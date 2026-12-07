import { crmEnv, isSupabaseConfigured } from "@/lib/crm/config";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { parseSubmission, storeSubmission, verifyNetlifySignature } from "@/lib/crm/inbound";

/**
 * Netlify Forms outgoing webhook: every order / free-sample request from
 * eiendomly.no lands here and is stored in the CRM. Only requests signed with
 * NETLIFY_FORMS_WEBHOOK_SECRET are accepted.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !crmEnv.supabaseServiceRoleKey || !crmEnv.formsWebhookSecret) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  const raw = await request.text();
  if (raw.length > 200_000) return Response.json({ error: "too_large" }, { status: 413 });
  if (!verifyNetlifySignature(crmEnv.formsWebhookSecret, raw, request.headers.get("x-webhook-signature"))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }
  const submission = parseSubmission(payload);
  // Spam (honeypot) or another form: acknowledge so Netlify doesn't retry.
  if (!submission) return Response.json({ ok: true, ignored: true });
  try {
    const result = await storeSubmission(createSupabaseServiceClient(), submission);
    return Response.json({ ok: true, ...result });
  } catch (err) {
    console.error("inbound form failed", err instanceof Error ? err.message : err);
    return Response.json({ error: "store_failed" }, { status: 500 });
  }
}
