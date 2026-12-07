import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSample, decideSample, draftSampleEmail, uploadEditedSample } from "@/lib/crm/actions-growth";
import { RECOMMENDABLE_SERVICES, SERVICES } from "@/lib/crm/constants";
import { sampleStorage, signedSampleUrls } from "@/lib/crm/samples";
import { crmEnv } from "@/lib/crm/config";
import { Badge, Card, Flash, PageHeader, btnPrimary, btnSecondary, dateTime, input, label, sp } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "Prøvebilder" };

const STATUS = {
  draft: { label: "Mangler redigert bilde", color: "gray" },
  ready: { label: "Venter på godkjenning", color: "amber" },
  approved: { label: "Godkjent", color: "green" },
  rejected: { label: "Avvist", color: "red" },
  sent: { label: "Sendt", color: "blue" },
} as const;

interface SampleRow {
  id: string;
  company_id: string;
  status: keyof typeof STATUS;
  permission_basis: "customer_upload" | "written_permission";
  permission_note: string;
  original_path: string;
  edited_path: string | null;
  composite_path: string | null;
  service: string;
  notes: string | null;
  created_at: string;
  companies: { name: string; general_email: string | null } | null;
}

export default async function SamplesPage({ searchParams }: PageProps<"/admin/samples">) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const companyParam = sp(params, "company") ?? "";
  const requestParam = sp(params, "request") ?? "";

  const [{ data: samplesData }, { data: candidates }] = await Promise.all([
    supabase.from("sample_images").select("*, companies(name, general_email)").order("created_at", { ascending: false }).limit(60),
    supabase
      .from("companies")
      .select("id, name")
      .eq("do_not_contact", false)
      .in("status", ["interested", "contacted", "qualified", "customer"])
      .order("updated_at", { ascending: false })
      .limit(80),
  ]);
  const samples = (samplesData ?? []) as SampleRow[];
  const storageReady = Boolean(crmEnv.supabaseServiceRoleKey);
  const urls = storageReady
    ? await signedSampleUrls(sampleStorage(), samples.flatMap((s) => [s.original_path, s.composite_path ?? ""])).catch(() => ({} as Record<string, string>))
    : {};
  const order = ["ready", "draft", "approved", "sent", "rejected"];
  samples.sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));

  return (
    <>
      <PageHeader
        title="Prøvebilder"
        description="Gratis før- og etterbilder. Lages bare av bilder kunden har sendt oss, eller har gitt skriftlig lov til å bruke. Du godkjenner før noe sendes."
      />
      <Flash ok={sp(params, "ok")} error={sp(params, "error")} detail={sp(params, "detail")} />

      <Card title="Nytt prøvebilde" className="mb-4">
        <form action={createSample} className="grid gap-3 text-sm sm:grid-cols-2">
          <input type="hidden" name="inbound_request_id" value={requestParam} />
          <div className="sm:col-span-2">
            <label className={label} htmlFor="company_id">Kunde</label>
            <select id="company_id" name="company_id" required defaultValue={companyParam} className={input}>
              <option value="" disabled>Velg kunde</option>
              {(candidates ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              {companyParam && !(candidates ?? []).some((c) => c.id === companyParam) && <option value={companyParam}>Valgt kunde</option>}
            </select>
          </div>
          <fieldset className="sm:col-span-2">
            <legend className={label}>Rett til å bruke bildet</legend>
            <label className="mr-4 inline-flex items-center gap-2"><input type="radio" name="permission_basis" value="customer_upload" defaultChecked required /> Kunden sendte bildet selv</label>
            <label className="inline-flex items-center gap-2"><input type="radio" name="permission_basis" value="written_permission" /> Skriftlig tillatelse til å bruke deres bilde</label>
          </fieldset>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="permission_note">Hvor og når (påkrevd)</label>
            <input id="permission_note" name="permission_note" required minLength={5} placeholder="F.eks. «Sendt via skjema 7.12» eller «Ja i e-post 8.12»" className={input} />
          </div>
          <div>
            <label className={label} htmlFor="original">Originalbilde (maks 5,5 MB)</label>
            <input id="original" name="original" type="file" accept="image/jpeg,image/png,image/webp" required className={input} />
          </div>
          <div>
            <label className={label} htmlFor="edited">Redigert bilde (kan lastes opp senere)</label>
            <input id="edited" name="edited" type="file" accept="image/jpeg,image/png,image/webp" className={input} />
          </div>
          <div>
            <label className={label} htmlFor="service">Tjeneste</label>
            <select id="service" name="service" defaultValue="photo_boost" className={input}>
              {RECOMMENDABLE_SERVICES.map((s) => <option key={s} value={s}>{SERVICES[s]}</option>)}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="notes">Notat</label>
            <input id="notes" name="notes" className={input} placeholder="Valgfritt" />
          </div>
          <p className="text-xs text-charcoal/60 sm:col-span-2">
            Rediger bildet slik du pleier (lys, farger, linjer, rydding). Ikke endre vegger, vinduer, gulv eller utsikt, og ikke skjul skader.
            Systemet lager et merket før/etter-bilde automatisk.
          </p>
          <div className="sm:col-span-2">
            <button type="submit" className={`${btnPrimary} w-full sm:w-auto`} disabled={!storageReady}>Lagre prøvebilde</button>
            {!storageReady && <span className="ml-2 text-xs text-red-700">Lagring krever SUPABASE_SERVICE_ROLE_KEY.</span>}
          </div>
        </form>
      </Card>

      <ul className="grid gap-3 lg:grid-cols-2">
        {samples.map((s) => (
          <li key={s.id} className="rounded-lg border border-charcoal/10 bg-white p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <Link href={`/admin/prospects/${s.company_id}`} className="font-medium hover:underline">{s.companies?.name ?? "Kunde"}</Link>
              <Badge color={STATUS[s.status].color}>{STATUS[s.status].label}</Badge>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed URLs from private storage */}
            <img
              src={urls[s.composite_path ?? ""] ?? urls[s.original_path]}
              alt={s.composite_path ? "Før og etter" : "Originalbilde"}
              className="w-full rounded-md bg-charcoal/5 object-contain"
              loading="lazy"
            />
            <p className="mt-2 text-xs text-charcoal/60">
              {SERVICES[s.service as keyof typeof SERVICES] ?? s.service} · {s.permission_basis === "customer_upload" ? "Kunden sendte bildet" : "Skriftlig tillatelse"}: {s.permission_note} · {dateTime(s.created_at)}
            </p>
            <div className="mt-3 flex flex-wrap items-start gap-2">
              {(s.status === "draft" || s.status === "ready") && (
                <form action={uploadEditedSample} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={s.id} />
                  <input name="edited" type="file" accept="image/jpeg,image/png,image/webp" required className="max-w-[14rem] text-xs" />
                  <button type="submit" className={btnSecondary}>{s.edited_path ? "Bytt redigert bilde" : "Last opp redigert"}</button>
                </form>
              )}
              {s.status === "ready" && (
                <form action={decideSample}>
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="decision" value="approve" />
                  <button type="submit" className={btnPrimary}>Godkjenn</button>
                </form>
              )}
              {s.status === "approved" && (
                <form action={draftSampleEmail}>
                  <input type="hidden" name="id" value={s.id} />
                  <button type="submit" className={btnPrimary} disabled={!s.companies?.general_email}>Lag e-post med bildet</button>
                </form>
              )}
              {["draft", "ready", "approved"].includes(s.status) && (
                <form action={decideSample}>
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="decision" value="reject" />
                  <ConfirmButton className={btnSecondary} message="Avvise dette prøvebildet?">Avvis</ConfirmButton>
                </form>
              )}
            </div>
          </li>
        ))}
        {!samples.length && (
          <li className="rounded-lg border border-dashed border-charcoal/20 bg-white p-6 text-center text-sm text-charcoal/60 lg:col-span-2">
            Ingen prøvebilder ennå. De starter oftest fra en forespørsel under Bestillinger.
          </li>
        )}
      </ul>
    </>
  );
}
