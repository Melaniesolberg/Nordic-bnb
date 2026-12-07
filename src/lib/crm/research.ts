import type { SupabaseClient } from "@supabase/supabase-js";
import { ANALYSIS_MAX_TOKENS, ANALYSIS_PHOTOS, PROMPT_VERSION, analyzeLead } from "@/lib/crm/ai";
import { assertAiBudget, computeLeadScore, computePriority, recordAiUsage } from "@/lib/crm/budget";
import { crmEnv } from "@/lib/crm/config";
import { snapshotWebsite } from "@/lib/crm/website";
import { isGenericEmail, normalizeEmail } from "@/lib/crm/normalize";
import { SERVICES, SERVICE_PRICE_NOK } from "@/lib/crm/constants";
import type { CompanyRow } from "@/lib/crm/types";
import { emitEvent } from "@/lib/crm/n8n";

export const QUALIFIED_SCORE = 60;

export type ContactChannel = "email" | "contact_form" | "phone" | "none";
export const CONTACT_CHANNEL_LABEL: Record<ContactChannel, string> = {
  email: "felles e-postadresse",
  contact_form: "kontaktskjema på nettsiden (manuelt)",
  phone: "bare telefon (manuelt)",
  none: "ingen funnet",
};

/** The lawful channel we can use, from what the code found (never from the AI). */
export function contactChannelFor(i: { genericEmail: boolean; contactForm: boolean; phone: boolean }): ContactChannel {
  if (i.genericEmail) return "email";
  if (i.contactForm) return "contact_form";
  if (i.phone) return "phone";
  return "none";
}

/**
 * Research one company: read its public website, ask Claude for an
 * assessment, store the result and an outreach draft (status «draft», which
 * a person must approve). Contact data is only taken from the register or
 * from text that literally appears on the company's own website.
 */
export async function analyzeCompany(
  supabase: SupabaseClient,
  companyId: string,
  userId: string | null,
  triggeredBy: "admin" | "worker" = "admin",
) {
  const { data: company, error } = await supabase.from("companies").select("*").eq("id", companyId).single<CompanyRow>();
  if (error || !company) throw new Error("Fant ikke selskapet.");

  // Cost cap first: no website fetch and no AI call when the budget is spent.
  // 14 000 chars covers the longest text prompt (12 000 chars of site text);
  // each photo costs at most ~1 600 input tokens (~5 000 chars' worth).
  const settings = await assertAiBudget(supabase, crmEnv.anthropicModel, 14_000 + ANALYSIS_PHOTOS * 5_000, ANALYSIS_MAX_TOKENS);

  const site = company.website ? await snapshotWebsite(company.website, { photos: ANALYSIS_PHOTOS }) : null;

  // E-mail: keep the register address; otherwise use a shared address found
  // on the company's own pages. Never anything the model wrote.
  let email = normalizeEmail(company.general_email);
  let emailSource: string | null = email ? "register" : null;
  if (!email && site?.ok) {
    const found = site.emails.find(isGenericEmail);
    if (found) {
      email = found;
      emailSource = "website";
    }
  }
  const generic = email ? isGenericEmail(email) : null;
  const contactChannel = contactChannelFor({ genericEmail: Boolean(email && generic), contactForm: Boolean(site?.hasContactForm), phone: Boolean(company.phone) });

  const result = await analyzeLead({
    name: company.name,
    segment: company.segment,
    city: company.city,
    naceDescription: company.nace_description,
    employees: company.employees,
    website: company.website,
    websiteTitle: site?.title ?? null,
    websiteText: site?.ok ? site.text : "",
    photos: site?.photos ?? [],
    extraFacts: [
      `Kontaktkanal funnet: ${CONTACT_CHANNEL_LABEL[contactChannel]}`,
      site?.pagesFetched.length ? `Sider lest: ${site.pagesFetched.length}` : null,
    ].filter((x): x is string => Boolean(x)),
  });
  if (result.usage)
    await recordAiUsage(supabase, result.usage, {
      companyId: company.id,
      purpose: "analysis",
      triggeredBy,
      usdNokRate: Number(settings.usd_nok_rate),
    });
  if (!result.ok) throw new Error(result.error);
  const { analysis } = result;
  const model = result.usage.model;

  const score = computeLeadScore({
    relevant: analysis.is_relevant,
    purchase: analysis.purchase_likelihood,
    improvement: analysis.improvement_potential,
    recurring: analysis.recurring_potential,
    units: analysis.units_estimate,
  });

  const qualified = analysis.is_relevant && score >= QUALIFIED_SCORE;
  const status = !analysis.is_relevant
    ? "unqualified"
    : ["new", "researched", "qualified"].includes(company.status)
      ? qualified
        ? "qualified"
        : "researched"
      : company.status;

  const priority = computePriority({
    score: analysis.is_relevant ? score : 0,
    recurring: analysis.recurring_potential,
    segment: company.segment,
    hasGenericEmail: Boolean(email && generic),
    units: analysis.units_estimate,
  });

  const update: Partial<CompanyRow> & Record<string, unknown> = {
    score,
    purchase_likelihood: analysis.purchase_likelihood,
    improvement_potential: analysis.improvement_potential,
    photo_quality: analysis.photos_assessed ? analysis.photo_quality : null,
    photo_issues: analysis.photos_assessed ? analysis.photo_issues : [],
    units_estimate: analysis.units_estimate,
    units_evidence: analysis.units_estimate === null ? null : analysis.units_evidence,
    services_offered: analysis.services_offered.slice(0, 5),
    contact_channel: contactChannel,
    recurring_potential: analysis.recurring_potential,
    priority,
    recommended_service: analysis.recommended_service,
    needs_summary: analysis.needs.join("\n"),
    score_reason: analysis.score_reason,
    analysis: {
      ...analysis,
      model,
      prompt_version: PROMPT_VERSION,
      website_checked: site ? { url: site.url, ok: site.ok, robots_blocked: site.blockedByRobots, pages: site.pagesFetched, error: site.error ?? null } : null,
      // Only the addresses of the photos are kept, never the images.
      photos_checked: site?.photos.map((p) => p.url) ?? [],
      email_source: emailSource,
    },
    analyzed_at: new Date().toISOString(),
    status,
    estimated_value_nok: company.estimated_value_nok ?? SERVICE_PRICE_NOK[analysis.recommended_service],
  };
  if (email && !company.general_email) {
    update.general_email = email;
    update.email_is_generic = generic;
  }
  // A shared company address from an official or own source is a valid
  // B2B basis. Personal addresses stay «none» until a person decides.
  if (company.contact_basis === "none" && email && generic) {
    update.contact_basis = "b2b_generic_address";
    update.contact_basis_note = emailSource === "website"
      ? `Felles adresse funnet på ${site?.url ?? "nettsiden"}`
      : "Felles adresse registrert i Brønnøysundregistrene";
    update.contact_basis_checked_at = new Date().toISOString();
  }

  const { error: upErr } = await supabase.from("companies").update(update).eq("id", company.id);
  if (upErr) throw new Error(upErr.message);

  await supabase.from("activities").insert({
    company_id: company.id,
    type: "ai_analysis",
    summary: `AI-analyse: score ${score}${analysis.units_estimate !== null ? `, ca. ${analysis.units_estimate} boliger` : ""}${analysis.photos_assessed ? `, bildekvalitet ${analysis.photo_quality}` : ""}, anbefalt ${SERVICES[analysis.recommended_service]}`,
    details: { model, prompt_version: PROMPT_VERSION, priority, triggered_by: triggeredBy, website: site?.url ?? null, website_ok: site?.ok ?? false },
    created_by: userId,
  });

  // A fresh draft for approval, unless the company must not be contacted or
  // already has a message waiting.
  if (analysis.is_relevant && !company.do_not_contact) {
    const { count } = await supabase
      .from("outreach_messages")
      .select("id", { count: "exact", head: true })
      .eq("company_id", company.id)
      .in("status", ["draft", "approved"]);
    if (!count) {
      await supabase.from("outreach_messages").insert({
        company_id: company.id,
        to_email: email && generic ? email : null,
        subject: analysis.outreach_subject.slice(0, 120),
        body: analysis.outreach_body,
        status: "draft",
        generated_by: "ai",
        prompt_version: PROMPT_VERSION,
        created_by: userId,
      });
    }
  }

  if (qualified) await emitEvent("prospect.qualified", { company_id: company.id, name: company.name, score });
  return { score, status, priority };
}
