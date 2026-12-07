import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loadSettings } from "@/lib/crm/settings";
import { currentOsloMonth, loadMonth, type Figure } from "@/lib/crm/finance";
import { Card, Flash, PageHeader, btnSecondary, nok, sp } from "@/components/admin/ui";

export const metadata = { title: "Økonomi" };

const KIND_STYLE = {
  faktisk: "bg-emerald-50 text-emerald-800 border-emerald-200",
  estimat: "bg-amber-50 text-amber-800 border-amber-200",
  prognose: "bg-sky-50 text-sky-800 border-sky-200",
} as const;

function Tile({ title, f, money = true, percent = false }: { title: string; f: Figure; money?: boolean; percent?: boolean }) {
  const v =
    f.value === null
      ? "–"
      : percent
        ? `${(f.value * 100).toLocaleString("nb-NO", { maximumFractionDigits: 1 })} %`
        : money
          ? nok(f.value)
          : Math.round(f.value).toLocaleString("nb-NO");
  return (
    <div className="rounded-lg border border-charcoal/10 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-charcoal/60">{title}</p>
        <span className={`rounded border px-1.5 py-0.5 text-[0.65rem] font-medium ${KIND_STYLE[f.kind]}`}>{f.kind}</span>
      </div>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{v}</p>
      {f.note && <p className="mt-1 text-xs text-charcoal/55">{f.note}</p>}
    </div>
  );
}

const shift = (y: number, m: number, d: number) => {
  const t = new Date(Date.UTC(y, m - 1 + d, 1));
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1 };
};

export default async function FinancePage({ searchParams }: PageProps<"/admin/finance">) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const settings = await loadSettings(supabase);
  if (!settings) return (<><PageHeader title="Økonomi" /><Flash error="migration" /></>);
  const now = currentOsloMonth();
  const m = /^(\d{4})-(\d{2})$/.exec(sp(params, "month") ?? "");
  const sel = m ? { year: Number(m[1]), month: Number(m[2]) } : now;
  const r = await loadMonth(supabase, settings, sel.year, sel.month);
  const prev = shift(sel.year, sel.month, -1);
  const next = shift(sel.year, sel.month, 1);
  const isCurrent = sel.year === now.year && sel.month === now.month;
  const fmt = (x: { year: number; month: number }) => `${x.year}-${String(x.month).padStart(2, "0")}`;

  return (
    <>
      <PageHeader
        title={`Økonomi – ${r.label}`}
        description="Grønn = faktiske tall. Gul = estimat ut fra Innstillinger. Blå = prognose."
        actions={
          <>
            <Link href={`/admin/finance?month=${fmt(prev)}`} className={btnSecondary}>← Forrige</Link>
            {!isCurrent && <Link href={`/admin/finance?month=${fmt(next)}`} className={btnSecondary}>Neste →</Link>}
            <Link href="/admin/reports" className={btnSecondary}>Ukerapport</Link>
          </>
        }
      />

      <Card title={`Mot målet: ${nok(r.goal)} i måneden`} className="mb-4">
        <div className="h-3 overflow-hidden rounded-full bg-charcoal/10" role="progressbar" aria-valuenow={Math.round(r.goalShare * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-3 rounded-full bg-coral" style={{ width: `${Math.max(1, r.goalShare * 100)}%` }} />
        </div>
        <p className="mt-2 text-sm">
          <strong>{nok(r.revenue.value)}</strong> av {nok(r.goal)} ({Math.round(r.goalShare * 100)} %).{" "}
          {r.ordersToGoal.value ? <>Det trengs omtrent <strong>{r.ordersToGoal.value} salg til</strong> ({r.ordersToGoal.note}).</> : "Målet er nådd."}
        </p>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile title="Omsetning" f={r.revenue} />
        <Tile title="Betalende kunder" f={r.payingCustomers} money={false} />
        <Tile title="Nye kunder" f={r.newCustomers} money={false} />
        <Tile title="Snitt per salg" f={r.averageOrder} />
        <Tile title="Gjentakende kunder" f={r.repeatCustomers} money={false} />
        <Tile title="Konvertering" f={r.conversion90d} percent />
        <Tile title="AI-kostnad" f={r.aiCost} />
        <Tile title="Markedsføring" f={r.marketingCost} />
        <Tile title="Kostnad per ny kunde" f={r.costPerNewCustomer} />
        <Tile title="Leveringskostnad" f={r.directCost} />
        <Tile title="Fortjeneste" f={r.profit} />
        <Tile title="Hele måneden" f={r.runRate} />
        <Tile title="Pipeline" f={r.weightedPipeline} />
      </div>
      <p className="mt-4 text-xs text-charcoal/55">
        Salg teller når en avtale er merket «vunnet» på kunden. Annonsekostnader legger du inn per uke under Ukerapport. Målet endres i databasen
        (crm_settings.monthly_revenue_goal_nok).
      </p>
    </>
  );
}
