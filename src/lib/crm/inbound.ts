import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getContent } from "@/content";
import { SERVICE_PRICE_NOK, type Channel, type Segment, type Service } from "@/lib/crm/constants";
import { normalizeDomain, normalizeEmail, normalizeName, isGenericEmail } from "@/lib/crm/normalize";
import { emitEvent } from "@/lib/crm/n8n";

/**
 * Orders and free-sample requests from the order form on eiendomly.no.
 *
 * The form is a Netlify Form. In Netlify, a «form submission notification»
 * of type outgoing webhook posts every submission to /api/crm/forms, signed
 * with a JWS secret (header X-Webhook-Signature, HS256, claims iss=netlify
 * and sha256 of the body). Nothing else can create inbound requests.
 */

// --- Signature ---------------------------------------------------------------

function b64urlDecode(s: string): Buffer {
  return Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

export function verifyNetlifySignature(secret: string, rawBody: string, signature: string | null): boolean {
  if (!secret || !signature) return false;
  const parts = signature.split(".");
  if (parts.length !== 3) return false;
  const [h, p, sig] = parts;
  try {
    const header = JSON.parse(b64urlDecode(h).toString("utf8")) as { alg?: string };
    if (header.alg !== "HS256") return false;
    const expected = createHmac("sha256", secret).update(`${h}.${p}`).digest();
    const given = b64urlDecode(sig);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
    const claims = JSON.parse(b64urlDecode(p).toString("utf8")) as { iss?: string; sha256?: string };
    const bodyHash = createHash("sha256").update(rawBody).digest("hex");
    return claims.iss === "netlify" && typeof claims.sha256 === "string" && claims.sha256 === bodyHash;
  } catch {
    return false;
  }
}

// --- Parsing -----------------------------------------------------------------

type FormServiceKey = "freeSample" | "photoBoost" | "virtualStaging" | "saleBoost" | "photography" | "brokerPlan" | "managerPlan" | "unsure";

/** A photo shoot is priced per job, so it arrives as an enquiry for a quote, not an order. */
const SERVICE_FROM_KEY: Record<Exclude<FormServiceKey, "freeSample" | "unsure" | "photography">, Service> = {
  photoBoost: "photo_boost",
  virtualStaging: "virtual_staging",
  saleBoost: "sale_boost",
  brokerPlan: "broker_plan",
  managerPlan: "manager_plan",
};

/** Form labels (Norwegian, English and Spanish) back to the service key. */
function serviceKeyFromLabel(label: string): FormServiceKey | null {
  const clean = label.trim().toLowerCase();
  for (const locale of ["no", "en", "es"] as const) {
    for (const o of getContent(locale).finalCta.form.serviceOptions) {
      if (o.label.trim().toLowerCase() === clean || o.key.toLowerCase() === clean) return o.key as FormServiceKey;
    }
  }
  return null;
}

const SEGMENT_FROM_TYPE: Record<string, Segment> = {
  megler: "real_estate_agent",
  "estate agent": "real_estate_agent",
  "airbnb-vert": "airbnb_manager",
  "airbnb host": "airbnb_manager",
  utleieforvalter: "airbnb_manager",
  "rental manager": "airbnb_manager",
  hotell: "hotel",
  hotel: "hotel",
  "privat utleier": "professional_landlord",
  "private landlord": "professional_landlord",
  "agente inmobiliario": "real_estate_agent",
  "anfitrión de airbnb": "airbnb_manager",
  "gestor de alquileres": "airbnb_manager",
  "propietario particular": "professional_landlord",
};

export function channelFromUtm(source: string | null, medium: string | null): Channel {
  const s = (source ?? "").toLowerCase();
  const m = (medium ?? "").toLowerCase();
  if (/google/.test(s) && /(cpc|paid|ppc|ads)/.test(m)) return "google_ads";
  if (/(facebook|instagram|meta|fb|ig)/.test(s)) return "meta_ads";
  if (/linkedin/.test(s)) return "linkedin";
  if (/(email|outreach|crm)/.test(s) || m === "email") return "outreach";
  return "organic";
}

export interface InboundSubmission {
  externalId: string;
  kind: "order" | "sample" | "question";
  name: string | null;
  email: string | null;
  customerType: string | null;
  segment: Segment;
  serviceLabel: string | null;
  service: Service | null;
  photosLink: string | null;
  message: string | null;
  marketingConsent: boolean;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  language: string | null;
  channel: Channel;
  receivedAt: string;
}

const str = (v: unknown, max = 2000): string | null => {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t ? t.slice(0, max) : null;
};
const checked = (v: unknown) => v === true || (typeof v === "string" && ["on", "true", "yes", "1", "ja"].includes(v.trim().toLowerCase()));

/** Netlify's submission payload -> what the CRM stores. Pure, for tests. */
export function parseSubmission(payload: unknown): InboundSubmission | null {
  if (!payload || typeof payload !== "object") return null;
  const p = payload as Record<string, unknown>;
  const data = (p.data && typeof p.data === "object" ? p.data : {}) as Record<string, unknown>;
  const id = str(p.id, 100);
  if (!id) return null;
  if (str(data["bot-field"])) return null; // honeypot filled: a bot
  const serviceLabel = str(data.service, 200);
  const key = serviceLabel ? serviceKeyFromLabel(serviceLabel) : null;
  const customerType = str(data.customer_type, 100);
  const utmSource = str(data.utm_source, 100);
  const utmMedium = str(data.utm_medium, 100);
  return {
    externalId: id,
    kind: key === "freeSample" ? "sample" : key && key !== "unsure" && key !== "photography" ? "order" : "question",
    name: str(data.name ?? p.name, 200),
    email: normalizeEmail(str(data.email ?? p.email, 320)),
    customerType,
    segment: (customerType && SEGMENT_FROM_TYPE[customerType.toLowerCase()]) || "other",
    serviceLabel,
    service: key && key in SERVICE_FROM_KEY ? SERVICE_FROM_KEY[key as keyof typeof SERVICE_FROM_KEY] : null,
    photosLink: str(data.photos_link, 1000),
    message: str(data.message, 4000),
    marketingConsent: checked(data.marketing_consent),
    utmSource,
    utmMedium,
    utmCampaign: str(data.utm_campaign, 200),
    language: str(data.language, 10),
    channel: channelFromUtm(utmSource, utmMedium),
    receivedAt: str(p.created_at, 40) ?? new Date().toISOString(),
  };
}

// --- Storing -----------------------------------------------------------------

const KIND_LABEL = { order: "Bestilling", sample: "Gratis prøvebilde ønsket", question: "Henvendelse" } as const;

/**
 * Stores one submission: the request itself, the customer (found by e-mail,
 * or created), an activity, and for paid services an open deal. Idempotent
 * on Netlify's submission id.
 */
export async function storeSubmission(supabase: SupabaseClient, s: InboundSubmission): Promise<{ id: string; duplicate: boolean }> {
  const { data: existing } = await supabase.from("inbound_requests").select("id").eq("external_id", s.externalId).maybeSingle();
  if (existing) return { id: existing.id as string, duplicate: true };

  // The customer: same e-mail first, then same contact person e-mail.
  let companyId: string | null = null;
  if (s.email) {
    const { data: byEmail } = await supabase.from("companies").select("id").eq("general_email", s.email).limit(1);
    companyId = byEmail?.[0]?.id ?? null;
    if (!companyId) {
      const { data: byContact } = await supabase.from("contacts").select("company_id").ilike("email", s.email).limit(1);
      companyId = byContact?.[0]?.company_id ?? null;
    }
  }
  const basis = s.marketingConsent ? "consent" : "inbound_inquiry";
  const basisNote = `${KIND_LABEL[s.kind]} via eiendomly.no ${s.receivedAt.slice(0, 10)}${s.marketingConsent ? ", krysset av for markedsføring" : ""}`;
  if (!companyId) {
    const name = s.name ?? s.email ?? "Ukjent kunde";
    const { data: created, error } = await supabase
      .from("companies")
      .insert({
        name,
        name_normalized: normalizeName(name),
        segment: s.segment,
        general_email: s.email,
        email_is_generic: s.email ? isGenericEmail(s.email) : null,
        domain: s.email && isGenericEmail(s.email) ? normalizeDomain(s.email) : null,
        source: "inbound",
        status: "interested",
        contact_basis: basis,
        contact_basis_note: basisNote,
        contact_basis_checked_at: new Date().toISOString(),
        acquisition_channel: s.channel,
        needs_review: true,
      })
      .select("id")
      .single();
    if (error) throw new Error(`Kunne ikke lagre kunden: ${error.message}`);
    companyId = created.id as string;
  } else {
    // Existing customer: they asked us, so a reply is lawful; a ticked
    // marketing box upgrades the basis to consent. Opt-outs are kept.
    const patch: Record<string, unknown> = { needs_review: true };
    if (s.marketingConsent) {
      patch.contact_basis = "consent";
      patch.contact_basis_note = basisNote;
      patch.contact_basis_checked_at = new Date().toISOString();
    }
    await supabase.from("companies").update(patch).eq("id", companyId);
    await supabase.from("companies").update({ status: "interested" }).eq("id", companyId).in("status", ["new", "researched", "qualified", "contacted"]);
  }

  let dealId: string | null = null;
  if (s.kind === "order" && s.service) {
    const { data: deal } = await supabase
      .from("deals")
      .insert({
        company_id: companyId,
        service: s.service,
        channel: s.channel,
        amount_nok: SERVICE_PRICE_NOK[s.service],
        status: "open",
        probability: 80,
        segment: s.segment,
        note: "Bestilt via eiendomly.no. Beløp er listepris – juster ved faktura.",
      })
      .select("id")
      .single();
    dealId = (deal?.id as string | undefined) ?? null;
  }

  const { data: req, error: reqErr } = await supabase
    .from("inbound_requests")
    .insert({
      external_id: s.externalId,
      kind: s.kind,
      company_id: companyId,
      deal_id: dealId,
      name: s.name,
      email: s.email,
      customer_type: s.customerType,
      service: s.serviceLabel,
      photos_link: s.photosLink,
      message: s.message,
      marketing_consent: s.marketingConsent,
      utm_source: s.utmSource,
      utm_medium: s.utmMedium,
      utm_campaign: s.utmCampaign,
      language: s.language,
      received_at: s.receivedAt,
    })
    .select("id")
    .single();
  if (reqErr) {
    if (reqErr.code === "23505") return { id: "", duplicate: true };
    throw new Error(`Kunne ikke lagre henvendelsen: ${reqErr.message}`);
  }

  await supabase.from("activities").insert({
    company_id: companyId,
    type: "inbound",
    summary: `${KIND_LABEL[s.kind]}${s.serviceLabel ? `: ${s.serviceLabel}` : ""}`.slice(0, 300),
    details: { inbound_request_id: req.id, photos_link: s.photosLink, channel: s.channel },
    follow_up_at: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
  });
  await emitEvent("inbound.received", { inbound_request_id: req.id, kind: s.kind, company_id: companyId });
  return { id: req.id as string, duplicate: false };
}
