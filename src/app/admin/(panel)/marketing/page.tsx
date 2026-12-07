import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { decideMarketingDraft, generateMarketingDrafts } from "@/lib/crm/actions-growth";
import { MARKETING_CHANNELS, type MarketingChannel } from "@/lib/crm/marketing";
import { Badge, Card, Flash, PageHeader, btnPrimary, btnSecondary, dateTime, input, label, nok, sp } from "@/components/admin/ui";

export const metadata = { title: "Markedsføring" };

const STATUS = { draft: "Utkast", approved: "Godkjent", rejected: "Avvist", published: "Publisert" } as const;
const TABS = ["draft", "approved", "published", "rejected"] as const;

interface DraftRow {
  id: string;
  channel: MarketingChannel;
  goal: string | null;
  audience: string | null;
  headline: string | null;
  body: string;
  call_to_action: string | null;
  details: {
    landing_url?: string;
    targeting?: string;
    budget_nok_per_day?: number;
    duration_days?: number;
    ab_test?: string;
    image_suggestion?: string;
    compliance_notes?: string;
  };
  status: keyof typeof STATUS;
  created_at: string;
}

export default async function MarketingPage({ searchParams }: PageProps<"/admin/marketing">) {
  const params = await searchParams;
  const tab = (TABS as readonly string[]).includes(sp(params, "tab") ?? "") ? (sp(params, "tab") as (typeof TABS)[number]) : "draft";
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("marketing_drafts").select("*").eq("status", tab).order("created_at", { ascending: false }).limit(60);
  const drafts = (data ?? []) as DraftRow[];

  return (
    <>
      <PageHeader
        title="Markedsføring"
        description="AI-utkast til innlegg og annonser mot privatpersoner. Ingenting publiseres og ingen penger brukes herfra – du kopierer det du godkjenner inn i Meta eller Google selv."
      />
      <Flash ok={sp(params, "ok")} error={sp(params, "error")} detail={sp(params, "detail")} />

      <Card title="Lag nye utkast" className="mb-4">
        <form action={generateMarketingDrafts} className="grid gap-3 text-sm">
          <fieldset>
            <legend className={label}>Kanaler</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {Object.entries(MARKETING_CHANNELS).map(([k, v]) => (
                <label key={k} className="inline-flex items-center gap-2">
                  <input type="checkbox" name="channels" value={k} defaultChecked={k === "before_after_ad" || k === "facebook_post"} className="h-5 w-5 accent-charcoal" />
                  {v}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label className={label} htmlFor="goal">Mål</label>
            <input id="goal" name="goal" className={input} placeholder="F.eks. gratis prøvebilder fra hytteeiere før påske" />
          </div>
          <div>
            <label className={label} htmlFor="notes">Notater (valgfritt)</label>
            <textarea id="notes" name="notes" rows={2} className={input} placeholder="Sesong, område, hva som har fungert før …" />
          </div>
          <div>
            <button type="submit" className={`${btnPrimary} w-full sm:w-auto`}>Lag utkast</button>
            <span className="mt-2 block text-xs text-charcoal/55 sm:ml-3 sm:mt-0 sm:inline">Koster omtrent 0,5–1 kr i AI. Teller mot AI-taket.</span>
          </div>
        </form>
      </Card>

      <nav className="mb-4 flex gap-1 overflow-x-auto border-b border-charcoal/10 text-sm" aria-label="Status">
        {TABS.map((t) => (
          <Link key={t} href={`/admin/marketing?tab=${t}`} className={`whitespace-nowrap border-b-2 px-3 py-2 ${tab === t ? "border-coral font-medium" : "border-transparent text-charcoal/60"}`}>
            {STATUS[t]}
          </Link>
        ))}
      </nav>

      <ul className="grid gap-3 lg:grid-cols-2">
        {drafts.map((d) => (
          <li key={d.id} className="rounded-lg border border-charcoal/10 bg-white p-4 text-sm">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <Badge color="blue">{MARKETING_CHANNELS[d.channel] ?? d.channel}</Badge>
              <span className="text-xs text-charcoal/55">{dateTime(d.created_at)}</span>
            </div>
            {d.headline && <p className="font-medium">{d.headline}</p>}
            <form action={decideMarketingDraft} className="mt-2 space-y-2">
              <input type="hidden" name="id" value={d.id} />
              <textarea name="body" defaultValue={d.body} rows={6} className={input} aria-label="Tekst" />
              {d.call_to_action && <p className="text-xs"><span className="text-charcoal/55">Knapp:</span> {d.call_to_action}{d.details.landing_url ? ` → ${d.details.landing_url}` : ""}</p>}
              <dl className="grid gap-1 rounded-md bg-charcoal/[0.03] p-3 text-xs">
                {d.audience && <div><dt className="inline text-charcoal/55">Målgruppe: </dt><dd className="inline">{d.audience}</dd></div>}
                {d.details.targeting && <div><dt className="inline text-charcoal/55">Målretting: </dt><dd className="inline">{d.details.targeting}</dd></div>}
                {d.details.budget_nok_per_day ? (
                  <div>
                    <dt className="inline text-charcoal/55">Budsjettforslag: </dt>
                    <dd className="inline">{nok(d.details.budget_nok_per_day)}/dag i {d.details.duration_days ?? "?"} dager ≈ {nok(d.details.budget_nok_per_day * (d.details.duration_days ?? 0))}</dd>
                  </div>
                ) : null}
                {d.details.ab_test && <div><dt className="inline text-charcoal/55">A/B-test: </dt><dd className="inline">{d.details.ab_test}</dd></div>}
                {d.details.image_suggestion && <div><dt className="inline text-charcoal/55">Bilde: </dt><dd className="inline">{d.details.image_suggestion}</dd></div>}
                {d.details.compliance_notes && <div className="text-amber-900"><dt className="inline">Sjekk før publisering: </dt><dd className="inline">{d.details.compliance_notes}</dd></div>}
              </dl>
              <div className="flex flex-wrap gap-2">
                {d.status !== "approved" && <button type="submit" name="status" value="approved" className={btnPrimary}>Godkjenn</button>}
                {d.status === "approved" && <button type="submit" name="status" value="published" className={btnPrimary}>Merk som publisert</button>}
                {d.status !== "rejected" && <button type="submit" name="status" value="rejected" className={btnSecondary}>Avvis</button>}
                {d.status !== "draft" && <button type="submit" name="status" value="draft" className={btnSecondary}>Tilbake til utkast</button>}
              </div>
            </form>
          </li>
        ))}
        {!drafts.length && <li className="rounded-lg border border-dashed border-charcoal/20 bg-white p-6 text-center text-charcoal/60 lg:col-span-2">Ingen utkast her.</li>}
      </ul>
      <p className="mt-4 text-xs text-charcoal/55">
        Annonsekostnader du faktisk bruker, legger du inn under Økonomi, så blir kostnad per kunde riktig.
      </p>
    </>
  );
}
