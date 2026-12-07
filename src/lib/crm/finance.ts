import type { SupabaseClient } from "@supabase/supabase-js";
import { osloMidnight, osloNow } from "@/lib/crm/budget";
import type { Service } from "@/lib/crm/constants";
import type { CrmSettings } from "@/lib/crm/settings";

/**
 * Monthly money overview. Every number says what kind it is:
 *  - «faktisk»: counted from registered sales, AI usage and costs you typed in
 *  - «estimat»: uses assumptions from Innstillinger (delivery cost per order)
 *  - «prognose»: a projection (run rate, weighted open deals)
 */

export type Kind = "faktisk" | "estimat" | "prognose";
export interface Figure {
  value: number | null;
  kind: Kind;
  note?: string;
}

export interface MonthDeal {
  company_id: string;
  service: Service;
  amount_nok: number;
  closed_at: string;
  direct_cost_nok: number | null;
}

export interface MonthInput {
  year: number;
  month: number; // 1–12
  now: Date;
  goal: number;
  wonThisMonth: MonthDeal[];
  /** company_id -> number of won deals ever (up to the end of the month) */
  wonCountByCompany: Record<string, number>;
  /** company ids whose first won deal is in this month */
  newCustomerIds: string[];
  aiCostNok: number;
  marketingCostNok: number;
  openPipeline: { amount_nok: number; probability: number }[];
  contacted90d: number;
  customers90d: number;
  directCostDefaults: Partial<Record<Service, number>>;
  averageOrderFallback: number;
}

export interface MonthReport {
  label: string;
  revenue: Figure;
  payingCustomers: Figure;
  newCustomers: Figure;
  averageOrder: Figure;
  repeatCustomers: Figure;
  conversion90d: Figure;
  aiCost: Figure;
  marketingCost: Figure;
  costPerNewCustomer: Figure;
  directCost: Figure;
  profit: Figure;
  runRate: Figure;
  weightedPipeline: Figure;
  goal: number;
  goalShare: number; // 0–1, actual revenue / goal
  ordersToGoal: Figure;
}

const MONTHS = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"];

/** Pure: all numbers for one month. */
export function computeMonth(i: MonthInput): MonthReport {
  const revenue = i.wonThisMonth.reduce((s, d) => s + (Number(d.amount_nok) || 0), 0);
  const companies = [...new Set(i.wonThisMonth.map((d) => d.company_id))];
  const orders = i.wonThisMonth.length;
  const repeat = companies.filter((c) => (i.wonCountByCompany[c] ?? 0) >= 2).length;
  const direct = i.wonThisMonth.reduce(
    (s, d) => s + (d.direct_cost_nok !== null && d.direct_cost_nok !== undefined ? Number(d.direct_cost_nok) : i.directCostDefaults[d.service] ?? 0),
    0,
  );
  const spend = i.aiCostNok + i.marketingCostNok;

  const start = osloMidnight(i.year, i.month, 1);
  const end = osloMidnight(i.month === 12 ? i.year + 1 : i.year, i.month === 12 ? 1 : i.month + 1, 1);
  const total = end.getTime() - start.getTime();
  const elapsed = Math.min(total, Math.max(0, i.now.getTime() - start.getTime()));
  const monthDone = elapsed >= total;
  const avgOrder = orders ? revenue / orders : null;
  const remaining = Math.max(0, i.goal - revenue);

  return {
    label: `${MONTHS[i.month - 1]} ${i.year}`,
    revenue: { value: revenue, kind: "faktisk" },
    payingCustomers: { value: companies.length, kind: "faktisk" },
    newCustomers: { value: i.newCustomerIds.length, kind: "faktisk" },
    averageOrder: { value: avgOrder, kind: "faktisk", note: orders ? `${orders} salg` : "ingen salg ennå" },
    repeatCustomers: { value: repeat, kind: "faktisk", note: "kunder denne måneden som har kjøpt minst to ganger" },
    conversion90d: {
      value: i.contacted90d ? i.customers90d / i.contacted90d : null,
      kind: "faktisk",
      note: `${i.customers90d} kunder av ${i.contacted90d} kontaktede siste 90 dager`,
    },
    aiCost: { value: i.aiCostNok, kind: "faktisk" },
    marketingCost: { value: i.marketingCostNok, kind: "faktisk", note: "slik du har lagt det inn" },
    costPerNewCustomer: { value: i.newCustomerIds.length ? spend / i.newCustomerIds.length : null, kind: "faktisk", note: "AI + markedsføring ÷ nye kunder" },
    directCost: { value: direct, kind: "estimat", note: "fra Innstillinger når salget ikke har egen kostnad" },
    profit: { value: revenue - spend - direct, kind: "estimat", note: "før skatt og egen tid" },
    runRate: {
      value: monthDone ? revenue : elapsed > 0 ? (revenue / elapsed) * total : null,
      kind: monthDone ? "faktisk" : "prognose",
      note: monthDone ? "måneden er ferdig" : "hvis tempoet holder resten av måneden",
    },
    weightedPipeline: {
      value: i.openPipeline.reduce((s, d) => s + (Number(d.amount_nok) || 0) * (Number(d.probability) || 0) / 100, 0),
      kind: "prognose",
      note: "åpne avtaler × sannsynlighet",
    },
    goal: i.goal,
    goalShare: i.goal > 0 ? Math.min(1, revenue / i.goal) : 0,
    ordersToGoal: {
      value: remaining === 0 ? 0 : Math.ceil(remaining / (avgOrder ?? i.averageOrderFallback)),
      kind: avgOrder ? "estimat" : "estimat",
      note: `med snitt ${Math.round(avgOrder ?? i.averageOrderFallback)} kr per salg`,
    },
  };
}

async function all<T>(build: (from: number, to: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; from < 20000; from += 1000) {
    const res = await build(from, from + 999);
    if (res.error) throw new Error(res.error.message);
    const data = (res.data as T[] | null) ?? [];
    out.push(...data);
    if (data.length < 1000) break;
  }
  return out;
}

export async function loadMonth(supabase: SupabaseClient, settings: CrmSettings, year: number, month: number, now = new Date()): Promise<MonthReport> {
  const start = osloMidnight(year, month, 1).toISOString();
  const end = osloMidnight(month === 12 ? year + 1 : year, month === 12 ? 1 : month + 1, 1).toISOString();
  const since90 = new Date(now.getTime() - 90 * 24 * 3600 * 1000).toISOString();
  const startDate = start.slice(0, 10);
  const endDate = end.slice(0, 10);

  const [won, allWon, ai, spend, open, sent90, won90] = await Promise.all([
    all<MonthDeal>((f, t) =>
      supabase.from("deals").select("company_id, service, amount_nok, closed_at, direct_cost_nok").eq("status", "won").gte("closed_at", start).lt("closed_at", end).range(f, t),
    ),
    all<{ company_id: string; closed_at: string }>((f, t) => supabase.from("deals").select("company_id, closed_at").eq("status", "won").lt("closed_at", end).range(f, t)),
    all<{ cost_nok: number }>((f, t) => supabase.from("ai_usage").select("cost_nok").gte("created_at", start).lt("created_at", end).range(f, t)),
    all<{ amount_nok: number }>((f, t) => supabase.from("channel_costs").select("amount_nok").gte("week_start", startDate).lt("week_start", endDate).range(f, t)),
    all<{ amount_nok: number; probability: number }>((f, t) => supabase.from("deals").select("amount_nok, probability").eq("status", "open").range(f, t)),
    all<{ company_id: string }>((f, t) => supabase.from("outreach_messages").select("company_id").eq("status", "sent").gte("sent_at", since90).range(f, t)),
    all<{ company_id: string }>((f, t) => supabase.from("deals").select("company_id").eq("status", "won").gte("closed_at", since90).range(f, t)),
  ]);

  const wonCountByCompany: Record<string, number> = {};
  const firstWon: Record<string, string> = {};
  for (const d of allWon) {
    wonCountByCompany[d.company_id] = (wonCountByCompany[d.company_id] ?? 0) + 1;
    if (!firstWon[d.company_id] || d.closed_at < firstWon[d.company_id]) firstWon[d.company_id] = d.closed_at;
  }
  const newCustomerIds = Object.entries(firstWon)
    .filter(([, at]) => at >= start && at < end)
    .map(([id]) => id);
  const contacted = new Set(sent90.map((r) => r.company_id));

  return computeMonth({
    year,
    month,
    now,
    goal: Number(settings.monthly_revenue_goal_nok ?? 100000),
    wonThisMonth: won,
    wonCountByCompany,
    newCustomerIds,
    aiCostNok: ai.reduce((s, r) => s + (Number(r.cost_nok) || 0), 0),
    marketingCostNok: spend.reduce((s, r) => s + (Number(r.amount_nok) || 0), 0),
    openPipeline: open,
    contacted90d: contacted.size,
    customers90d: new Set(won90.map((r) => r.company_id).filter((id) => contacted.has(id))).size,
    directCostDefaults: settings.direct_cost_nok,
    averageOrderFallback: Number(settings.average_order_estimate_nok ?? 2500),
  });
}

export function currentOsloMonth(now = new Date()) {
  const n = osloNow(now);
  return { year: n.year, month: n.month };
}
