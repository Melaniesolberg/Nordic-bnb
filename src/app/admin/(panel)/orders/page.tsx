import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { setInboundStatus } from "@/lib/crm/actions-growth";
import { CHANNELS } from "@/lib/crm/constants";
import { channelFromUtm } from "@/lib/crm/inbound";
import { Badge, Flash, PageHeader, btnPrimary, btnSecondary, dateTime, sp } from "@/components/admin/ui";

export const metadata = { title: "Bestillinger" };

const KIND = { order: { label: "Bestilling", color: "green" }, sample: { label: "Gratis prøvebilde", color: "blue" }, question: { label: "Henvendelse", color: "gray" } } as const;
const TABS = { open: "Åpne", done: "Ferdige", spam: "Spam" } as const;

interface InboundRow {
  id: string;
  kind: keyof typeof KIND;
  status: string;
  company_id: string | null;
  deal_id: string | null;
  name: string | null;
  email: string | null;
  customer_type: string | null;
  service: string | null;
  photos_link: string | null;
  message: string | null;
  marketing_consent: boolean;
  utm_source: string | null;
  utm_medium: string | null;
  received_at: string;
}

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const params = await searchParams;
  const tab = (sp(params, "tab") ?? "open") in TABS ? ((sp(params, "tab") ?? "open") as keyof typeof TABS) : "open";
  const supabase = await createSupabaseServerClient();
  const statuses = tab === "open" ? ["new", "in_progress"] : [tab];
  const { data } = await supabase.from("inbound_requests").select("*").in("status", statuses).order("received_at", { ascending: false }).limit(100);
  const rows = (data ?? []) as InboundRow[];
  const returnTo = `/admin/orders?tab=${tab}`;

  return (
    <>
      <PageHeader
        title="Bestillinger"
        description="Bestillinger og ønsker om gratis prøvebilde fra eiendomly.no. Svar innen 24 timer på hverdager – det er dette som blir til penger."
      />
      <Flash ok={sp(params, "ok")} error={sp(params, "error")} detail={sp(params, "detail")} />
      <nav className="mb-4 flex gap-1 border-b border-charcoal/10 text-sm" aria-label="Status">
        {Object.entries(TABS).map(([k, v]) => (
          <Link key={k} href={`/admin/orders?tab=${k}`} className={`border-b-2 px-3 py-2 ${tab === k ? "border-coral font-medium" : "border-transparent text-charcoal/60"}`}>
            {v}
          </Link>
        ))}
      </nav>
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="rounded-lg border border-charcoal/10 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium">{r.name ?? r.email ?? "Ukjent"}</p>
                <p className="break-all text-xs text-charcoal/60">
                  {r.email ?? "ingen e-post"} · {r.customer_type ?? "ukjent kundetype"} · {dateTime(r.received_at)}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge color={KIND[r.kind].color}>{KIND[r.kind].label}</Badge>
                {r.status === "new" && <Badge color="amber">Ny</Badge>}
                {r.marketing_consent && <Badge color="green">Samtykke til markedsføring</Badge>}
              </div>
            </div>
            {r.service && <p className="mt-2 text-sm"><span className="text-charcoal/60">Tjeneste:</span> {r.service}</p>}
            {r.photos_link && (
              <p className="mt-1 break-all text-sm">
                <span className="text-charcoal/60">Bilder:</span>{" "}
                <a href={r.photos_link} target="_blank" rel="noreferrer noopener" className="underline">{r.photos_link}</a>
              </p>
            )}
            {r.message && <p className="mt-2 whitespace-pre-line rounded-md bg-charcoal/[0.03] p-3 text-sm">{r.message}</p>}
            <p className="mt-2 text-xs text-charcoal/55">Kilde: {CHANNELS[channelFromUtm(r.utm_source, r.utm_medium)]}{r.utm_source ? ` (${r.utm_source})` : ""}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {r.kind === "sample" && r.company_id && (
                <Link href={`/admin/samples?company=${r.company_id}&request=${r.id}`} className={btnPrimary}>Lag prøvebilde</Link>
              )}
              {r.company_id && <Link href={`/admin/prospects/${r.company_id}`} className={btnSecondary}>Åpne kunden</Link>}
              {r.email && <a href={`mailto:${r.email}`} className={btnSecondary}>Svar på e-post</a>}
              {(["in_progress", "done", "spam"] as const)
                .filter((s) => s !== r.status)
                .map((s) => (
                  <form key={s} action={setInboundStatus}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value={s} />
                    <input type="hidden" name="return_to" value={returnTo} />
                    <button type="submit" className={btnSecondary}>{s === "in_progress" ? "Under arbeid" : s === "done" ? "Ferdig" : "Spam"}</button>
                  </form>
                ))}
            </div>
          </li>
        ))}
        {!rows.length && (
          <li className="rounded-lg border border-dashed border-charcoal/20 bg-white p-6 text-center text-sm text-charcoal/60">
            Ingen her. Nye bestillinger fra nettsiden dukker opp automatisk.
          </li>
        )}
      </ul>
    </>
  );
}
