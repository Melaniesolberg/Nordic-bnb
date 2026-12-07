"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireWriter } from "@/lib/crm/auth";
import { crmEnv } from "@/lib/crm/config";
import { SERVICES } from "@/lib/crm/constants";
import { approveMessages } from "@/lib/crm/send";
import { assertAiBudget, BudgetExceededError, recordAiUsage } from "@/lib/crm/budget";
import { MARKETING_CHANNELS, MARKETING_MAX_TOKENS, MARKETING_PROMPT_VERSION, draftMarketing, type MarketingChannel } from "@/lib/crm/marketing";
import {
  checkUpload,
  downloadSampleFile,
  makeComposite,
  sampleStorage,
  storeComposite,
  uploadSampleFile,
} from "@/lib/crm/samples";
import { normalizeEmail } from "@/lib/crm/normalize";

/**
 * Server actions for orders, sample images, faster approval and marketing
 * drafts. Every action checks the admin session first; nothing here sends
 * e-mail or publishes anything.
 */

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};
const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

function back(path: string, params: Record<string, string>): never {
  const url = new URL(path.startsWith("/admin") ? path : "/admin", "http://local");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  redirect(`${url.pathname}${url.search}`);
}

// --- Inbound requests ------------------------------------------------------

export async function setInboundStatus(formData: FormData) {
  await requireWriter();
  const supabase = await createSupabaseServerClient();
  const id = str(formData, "id");
  const status = (["new", "in_progress", "done", "spam"] as const).find((s) => s === str(formData, "status"));
  const returnTo = str(formData, "return_to") || "/admin/orders";
  if (!isUuid(id) || !status) back(returnTo, { error: "invalid" });
  await supabase
    .from("inbound_requests")
    .update({ status, handled_at: status === "done" || status === "spam" ? new Date().toISOString() : null })
    .eq("id", id);
  revalidatePath("/admin", "layout");
  back(returnTo, { ok: "saved" });
}

// --- Faster approval: edit and approve in one tap ---------------------------

export async function saveAndApproveMessage(formData: FormData) {
  const session = await requireWriter();
  const supabase = await createSupabaseServerClient();
  const id = str(formData, "id");
  const subject = str(formData, "subject").slice(0, 120);
  const body = str(formData, "body").slice(0, 5000);
  const returnTo = str(formData, "return_to") || "/admin/outreach";
  if (!isUuid(id) || !subject || !body) back(returnTo, { error: "message_invalid" });
  const { data: saved } = await supabase
    .from("outreach_messages")
    .update({ subject, body, generated_by: "manual" })
    .eq("id", id)
    .eq("status", "draft")
    .select("id");
  if (!saved?.length) back(returnTo, { error: "state" });
  const approve = str(formData, "approve") === "1";
  if (approve) {
    const [r] = await approveMessages(supabase, [id], session.userId);
    revalidatePath("/admin", "layout");
    if (!r?.ok) back(returnTo, { error: "blocked_approve", detail: r?.reason ?? "" });
    back(returnTo, { ok: "approved" });
  }
  revalidatePath("/admin", "layout");
  back(returnTo, { ok: "message" });
}

// --- Sample before/after images ---------------------------------------------

export async function createSample(formData: FormData) {
  const session = await requireWriter();
  const supabase = await createSupabaseServerClient();
  const companyId = str(formData, "company_id");
  const requestId = str(formData, "inbound_request_id");
  const basis = (["customer_upload", "written_permission"] as const).find((b) => b === str(formData, "permission_basis"));
  const note = str(formData, "permission_note");
  const service = str(formData, "service") in SERVICES ? str(formData, "service") : "photo_boost";
  const original = formData.get("original") as File | null;
  const edited = formData.get("edited") as File | null;
  const returnTo = "/admin/samples";

  if (!isUuid(companyId)) back(returnTo, { error: "sample_company" });
  // Never without a documented right to use the photo.
  if (!basis || note.length < 5) back(returnTo, { error: "sample_permission" });
  const problem = checkUpload(original);
  if (problem) back(returnTo, { error: "upload", detail: problem });
  if (edited && edited.size > 0 && checkUpload(edited)) back(returnTo, { error: "upload", detail: checkUpload(edited)! });

  const id = crypto.randomUUID();
  const storage = sampleStorage();
  let originalPath = "";
  let editedPath: string | null = null;
  let compositePath: string | null = null;
  try {
    originalPath = await uploadSampleFile(storage, id, "original", original!);
    if (edited && edited.size > 0) {
      editedPath = await uploadSampleFile(storage, id, "edited", edited);
      const composite = await makeComposite(Buffer.from(await original!.arrayBuffer()), Buffer.from(await edited.arrayBuffer()));
      compositePath = await storeComposite(storage, id, composite);
    }
  } catch (err) {
    back(returnTo, { error: "upload", detail: err instanceof Error ? err.message : "Opplasting feilet" });
  }

  const { error } = await supabase.from("sample_images").insert({
    id,
    company_id: companyId,
    inbound_request_id: isUuid(requestId) ? requestId : null,
    permission_basis: basis,
    permission_note: note,
    original_path: originalPath,
    edited_path: editedPath,
    composite_path: compositePath,
    service,
    status: compositePath ? "ready" : "draft",
    notes: str(formData, "notes") || null,
    created_by: session.userId,
  });
  if (error) back(returnTo, { error: "save", detail: error.message });
  if (isUuid(requestId)) await supabase.from("inbound_requests").update({ status: "in_progress" }).eq("id", requestId).eq("status", "new");
  revalidatePath("/admin", "layout");
  back(returnTo, { ok: compositePath ? "sample_ready" : "sample_created" });
}

export async function uploadEditedSample(formData: FormData) {
  await requireWriter();
  const supabase = await createSupabaseServerClient();
  const id = str(formData, "id");
  const edited = formData.get("edited") as File | null;
  const returnTo = "/admin/samples";
  if (!isUuid(id)) back(returnTo, { error: "invalid" });
  const problem = checkUpload(edited);
  if (problem) back(returnTo, { error: "upload", detail: problem });
  const { data: sample } = await supabase.from("sample_images").select("id, original_path, status").eq("id", id).maybeSingle();
  if (!sample || ["approved", "sent"].includes(sample.status)) back(returnTo, { error: "state" });
  try {
    const storage = sampleStorage();
    const editedPath = await uploadSampleFile(storage, id, "edited", edited!);
    const composite = await makeComposite(await downloadSampleFile(storage, sample.original_path), Buffer.from(await edited!.arrayBuffer()));
    const compositePath = await storeComposite(storage, id, composite);
    await supabase.from("sample_images").update({ edited_path: editedPath, composite_path: compositePath, status: "ready" }).eq("id", id);
  } catch (err) {
    back(returnTo, { error: "upload", detail: err instanceof Error ? err.message : "Opplasting feilet" });
  }
  revalidatePath("/admin", "layout");
  back(returnTo, { ok: "sample_ready" });
}

export async function decideSample(formData: FormData) {
  const session = await requireWriter();
  const supabase = await createSupabaseServerClient();
  const id = str(formData, "id");
  const decision = str(formData, "decision");
  const returnTo = str(formData, "return_to") || "/admin/samples";
  if (!isUuid(id) || !["approve", "reject"].includes(decision)) back(returnTo, { error: "invalid" });
  // Approve only a finished before/after; reject anything not yet sent.
  const query =
    decision === "approve"
      ? supabase
          .from("sample_images")
          .update({ status: "approved", approved_by: session.userId, approved_at: new Date().toISOString() })
          .eq("id", id)
          .eq("status", "ready")
      : supabase.from("sample_images").update({ status: "rejected" }).eq("id", id).in("status", ["draft", "ready", "approved"]);
  const { data: done } = await query.select("id");
  if (!done?.length) back(returnTo, { error: "state" });
  revalidatePath("/admin", "layout");
  back(returnTo, { ok: decision === "approve" ? "sample_approved" : "sample_rejected" });
}

/** Approved sample -> e-mail draft with the image attached (still needs approval to send). */
export async function draftSampleEmail(formData: FormData) {
  const session = await requireWriter();
  const supabase = await createSupabaseServerClient();
  const id = str(formData, "id");
  const returnTo = "/admin/samples";
  const { data: sample } = await supabase
    .from("sample_images")
    .select("id, company_id, status, service, companies(name, general_email)")
    .eq("id", id)
    .maybeSingle();
  const company = sample?.companies as unknown as { name: string; general_email: string | null } | null;
  if (!sample || sample.status !== "approved" || !company) back(returnTo, { error: "state" });
  const to = normalizeEmail(company.general_email);
  if (!to) back(returnTo, { error: "noemail" });
  const serviceName = SERVICES[sample.service as keyof typeof SERVICES] ?? "Bildeløft";
  const { error } = await supabase.from("outreach_messages").insert({
    company_id: sample.company_id,
    to_email: to,
    subject: "Gratis prøvebilde fra Eiendomly",
    body: [
      "Hei,",
      "",
      "Takk for bildet! Vedlagt er det samme bildet før og etter redigering, så dere kan se forskjellen side om side.",
      "",
      `Vi har justert lys, farger og linjer uten å endre selve boligen. Vil dere ha resten av bildene gjort på samme måte, er ${serviceName.toLowerCase()} det som passer. Dere bestiller enkelt på eiendomly.no/bestill, eller svarer på denne e-posten.`,
    ].join("\n"),
    status: "draft",
    generated_by: "template",
    sample_image_id: sample.id,
    prompt_version: "sample-v1",
    created_by: session.userId,
  });
  if (error) back(returnTo, { error: "save", detail: error.message });
  revalidatePath("/admin", "layout");
  back("/admin/outreach", { ok: "message" });
}

// --- B2C marketing drafts -----------------------------------------------------

export async function generateMarketingDrafts(formData: FormData) {
  const session = await requireWriter();
  const supabase = await createSupabaseServerClient();
  const channels = [...new Set(formData.getAll("channels").map(String))].filter((c): c is MarketingChannel => c in MARKETING_CHANNELS).slice(0, 5);
  if (!channels.length) back("/admin/marketing", { error: "none" });
  let settings;
  try {
    settings = await assertAiBudget(supabase, crmEnv.anthropicModel, 6_000, MARKETING_MAX_TOKENS);
  } catch (err) {
    back("/admin/marketing", { error: "ai", detail: err instanceof BudgetExceededError ? err.message : "Kunne ikke sjekke AI-budsjettet." });
  }
  const result = await draftMarketing({ channels, goal: str(formData, "goal").slice(0, 300), notes: str(formData, "notes").slice(0, 1500) });
  if (result.usage)
    await recordAiUsage(supabase, result.usage, { companyId: null, purpose: "marketing", triggeredBy: "admin", usdNokRate: Number(settings.usd_nok_rate) });
  if (!result.ok) back("/admin/marketing", { error: "ai", detail: result.error });
  const rows = result.drafts.map((d) => ({
    channel: d.channel,
    goal: d.goal,
    audience: d.audience,
    headline: d.headline,
    body: d.body,
    call_to_action: d.call_to_action,
    details: {
      landing_url: d.landing_url,
      targeting: d.targeting,
      budget_nok_per_day: d.budget_nok_per_day,
      duration_days: d.duration_days,
      ab_test: d.ab_test,
      image_suggestion: d.image_suggestion,
      compliance_notes: d.compliance_notes,
    },
    status: "draft",
    prompt_version: MARKETING_PROMPT_VERSION,
    created_by: session.userId,
  }));
  const { error } = await supabase.from("marketing_drafts").insert(rows);
  if (error) back("/admin/marketing", { error: "save", detail: error.message });
  revalidatePath("/admin/marketing");
  back("/admin/marketing", { ok: `drafts:${rows.length}` });
}

export async function decideMarketingDraft(formData: FormData) {
  await requireWriter();
  const supabase = await createSupabaseServerClient();
  const id = str(formData, "id");
  const status = (["approved", "rejected", "published", "draft"] as const).find((s) => s === str(formData, "status"));
  if (!isUuid(id) || !status) back("/admin/marketing", { error: "invalid" });
  const patch: Record<string, unknown> = { status, decided_at: new Date().toISOString() };
  const body = str(formData, "body");
  if (body) patch.body = body.slice(0, 3000);
  await supabase.from("marketing_drafts").update(patch).eq("id", id);
  revalidatePath("/admin/marketing");
  back("/admin/marketing", { ok: "saved" });
}
