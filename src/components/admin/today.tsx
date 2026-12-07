import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import { aiSpend, osloDayStart, osloMonthStart } from "@/lib/crm/budget";
import { loadSettings } from "@/lib/crm/settings";
import { isOutreachSendingEnabled } from "@/lib/crm/config";
import { rankTasks } from "@/lib/crm/tasks";
import { isoDaysFromNow } from "@/lib/crm/time";
import { Card, dateTime, nok } from "@/components/admin/ui";

/**
 * The page to open once a day: today's tasks, most valuable first, and the
 * few numbers that say whether things are moving.
 */
export async function TodayPanel({ supabase }: { supabase: SupabaseClient }) {
  const settings = await loadSettings(supabase);
  if (!settings) {
    return (
      <Card title="Dagens oppgaver" className="mb-4">
        <p className="text-sm text-charcoal/70">
          Databasen er ikke ferdig satt opp. Kjør migreringene i <code>supabase/migrations</code> i Supabase.
        </p>
      </Card>
    );
  }
  const dayStart = osloDayStart().toISOString();
  const monthStart = osloMonthStart().toISOString();
  const nowIso = isoDaysFromNow(0);
  const count = (q: PromiseLike<{ count: number | null }>) => Promise.resolve(q).then((r) => r.count ?? 0);

  const [inbound, replies, interested, openDealCompanies, samplesReady, samplesDraft, drafts, followDrafts, approved, followUps, mkt, newLeads, sentToday, wonMonth, lastRun, spent] =
    await Promise.all([
      supabase.from("inbound_requests").select("id, kind, name, email, company_id, service, deal_id, deals(amount_nok)").eq("status", "new").order("received_at").limit(20),
      supabase.from("companies").select("id, name, estimated_value_nok").eq("needs_review", true).limit(10),
      supabase.from("companies").select("id, name, estimated_value_nok").eq("status", "interested").eq("do_not_contact", false).limit(30),
      supabase.from("deals").select("company_id").eq("status", "open").limit(500),
      count(supabase.from("sample_images").select("id", { count: "exact", head: true }).eq("status", "ready")),
      count(supabase.from("sample_images").select("id", { count: "exact", head: true }).eq("status", "draft")),
      count(supabase.from("outreach_messages").select("id", { count: "exact", head: true }).eq("status", "draft")),
      count(supabase.from("outreach_messages").select("id", { count: "exact", head: true }).eq("status", "draft").gt("sequence_step", 1)),
      count(supabase.from("outreach_messages").select("id", { count: "exact", head: true }).eq("status", "approved")),
      count(supabase.from("activities").select("id", { count: "exact", head: true }).not("follow_up_at", "is", null).lte("follow_up_at", nowIso).gte("follow_up_at", isoDaysFromNow(-14))),
      count(supabase.from("marketing_drafts").select("id", { count: "exact", head: true }).eq("status", "draft")),
      count(supabase.from("companies").select("id", { count: "exact", head: true }).gte("created_at", isoDaysFromNow(-1))),
      count(supabase.from("outreach_messages").select("id", { count: "exact", head: true }).eq("status", "sent").gte("sent_at", dayStart)),
      supabase.from("deals").select("amount_nok").eq("status", "won").gte("closed_at", monthStart).limit(1000),
      supabase.from("worker_runs").select("status, started_at, error").order("started_at", { ascending: false }).limit(1),
      aiSpend(supabase).catch(() => ({ today: 0, month: 0 })),
    ]);

  type InboundRow = { id: string; kind: string; name: string | null; email: string | null; company_id: string | null; service: string | null; deals: { amount_nok: number } | null };
  const inboundRows = (inbound.data ?? []) as unknown as InboundRow[];
  const reviewIds = new Set((replies.data ?? []).map((r) => r.id as string));
  const withDeal = new Set((openDealCompanies.data ?? []).map((d) => d.company_id as string));
  const inboundCompanies = new Set(inboundRows.map((r) => r.company_id));
  const sending = isOutreachSendingEnabled();
  const avg = Number(settings.average_order_estimate_nok ?? 2500);

  const tasks = rankTasks({
    averageOrder: avg,
    orders: inboundRows.filter((r) => r.kind !== "sample").map((r) => ({ id: r.id, name: r.name ?? r.email ?? "kunde", service: r.service, amount: r.deals?.amount_nok ?? null })),
    sampleRequests: inboundRows.filter((r) => r.kind === "sample").map((r) => ({ id: r.id, name: r.name ?? r.email ?? "kunde", companyId: r.company_id })),
    replies: (replies.data ?? []).filter((r) => !inboundCompanies.has(r.id)).map((r) => ({ id: r.id, name: r.name, value: r.estimated_value_nok })),
    samplesToApprove: samplesReady,
    samplesMissingEdit: samplesDraft,
    draftsToApprove: drafts,
    followUpDrafts: followDrafts,
    approvedUnsent: approved,
    sendingEnabled: sending,
    interestedWithoutDeal: (interested.data ?? [])
      .filter((c) => !withDeal.has(c.id) && !reviewIds.has(c.id) && !inboundCompanies.has(c.id))
      .slice(0, 5)
      .map((c) => ({ id: c.id, name: c.name, value: c.estimated_value_nok })),
    followUpsDue: followUps,
    marketingDrafts: mkt,
  });
  const minutes = tasks.reduce((s, t) => s + t.minutes, 0);
  const revenueMonth = (wonMonth.data ?? []).reduce((s, d) => s + (Number(d.amount_nok) || 0), 0);
  const goal = Number(settings.monthly_revenue_goal_nok ?? 100000);
  const run = lastRun.data?.[0];

  return (
    <div className="mb-4 space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Link href="/admin/finance" className="rounded-lg border border-charcoal/10 bg-white p-3 hover:border-charcoal/30">
          <p className="text-xs text-charcoal/60">Omsetning denne måneden</p>
          <p className="text-lg font-semibold tabular-nums">{nok(revenueMonth)}</p>
          <div className="mt-1 h-1.5 rounded-full bg-charcoal/10"><div className="h-1.5 rounded-full bg-coral" style={{ width: `${Math.min(100, Math.max(1, (revenueMonth / goal) * 100))}%` }} /></div>
          <p className="mt-1 text-[0.7rem] text-charcoal/55">mål {nok(goal)}</p>
        </Link>
        <Link href="/admin/prospects?sort=priority" className="rounded-lg border border-charcoal/10 bg-white p-3 hover:border-charcoal/30">
          <p className="text-xs text-charcoal/60">Nye kunder funnet (24 t)</p>
          <p className="text-lg font-semibold tabular-nums">{newLeads}</p>
        </Link>
        <Link href="/admin/outreach?tab=sent" className="rounded-lg border border-charcoal/10 bg-white p-3 hover:border-charcoal/30">
          <p className="text-xs text-charcoal/60">Sendt i dag</p>
          <p className="text-lg font-semibold tabular-nums">{sending ? `${sentToday} / ${settings.daily_send_cap}` : "Av"}</p>
        </Link>
        <Link href="/admin/finance" className="rounded-lg border border-charcoal/10 bg-white p-3 hover:border-charcoal/30">
          <p className="text-xs text-charcoal/60">AI i dag / måned</p>
          <p className="text-lg font-semibold tabular-nums">{spent.today.toFixed(0)} / {Math.round(spent.month)} kr</p>
          <p className="mt-1 text-[0.7rem] text-charcoal/55">tak {Number(settings.ai_daily_budget_nok)} / {Number(settings.ai_monthly_budget_nok)} kr</p>
        </Link>
      </div>

      <Card title={tasks.length ? `Dagens oppgaver – ca. ${minutes} min` : "Dagens oppgaver"}>
        {tasks.length ? (
          <ol className="divide-y divide-charcoal/5">
            {tasks.slice(0, 10).map((t, i) => (
              <li key={t.key}>
                <Link href={t.href} className="flex items-center gap-3 py-2.5 hover:bg-charcoal/[0.02]">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${i < 3 ? "bg-coral text-white" : "bg-charcoal/10 text-charcoal/70"}`}>{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{t.title}</span>
                    <span className="block text-xs text-charcoal/60">{t.detail} · ca. {t.minutes} min</span>
                  </span>
                  <span className="shrink-0 text-right text-xs tabular-nums text-charcoal/60" title="Estimert verdi">≈ {nok(t.value)}</span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-charcoal/70">Ingenting som haster. Autopiloten finner nye kunder i bakgrunnen.</p>
        )}
        <p className="mt-3 text-xs text-charcoal/55">
          Sortert etter estimert verdi (snittordre {nok(avg)}). Autopilot {settings.autopilot_enabled ? "på" : "av"} · siste kjøring{" "}
          {run ? `${dateTime(run.started_at)} (${run.status})` : "ingen ennå"}
          {run?.error ? ` – ${run.error}` : ""}
        </p>
      </Card>
    </div>
  );
}
