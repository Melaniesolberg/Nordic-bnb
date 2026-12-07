/**
 * «Dagens oppgaver»: everything that needs a person today, as one list
 * sorted by expected value in NOK (an estimate, shown as such). The weights
 * are deliberately simple: work closest to money comes first.
 */

export interface TaskInput {
  averageOrder: number;
  orders: { id: string; name: string; service: string | null; amount: number | null }[];
  sampleRequests: { id: string; name: string; companyId: string | null }[];
  replies: { id: string; name: string; value: number | null }[];
  samplesToApprove: number;
  samplesMissingEdit: number;
  draftsToApprove: number;
  followUpDrafts: number;
  approvedUnsent: number;
  sendingEnabled: boolean;
  interestedWithoutDeal: { id: string; name: string; value: number | null }[];
  followUpsDue: number;
  marketingDrafts: number;
}

export interface DailyTask {
  key: string;
  title: string;
  detail: string;
  href: string;
  value: number;
  minutes: number;
}

export function rankTasks(i: TaskInput): DailyTask[] {
  const avg = i.averageOrder;
  const t: DailyTask[] = [];
  for (const o of i.orders)
    t.push({
      key: `order-${o.id}`,
      title: `Bekreft bestilling fra ${o.name}`,
      detail: o.service ?? "Bestilling",
      href: "/admin/orders",
      value: Math.round((o.amount ?? avg) * 0.9),
      minutes: 5,
    });
  for (const r of i.sampleRequests)
    t.push({
      key: `sample-${r.id}`,
      title: `Lag gratis prøvebilde til ${r.name}`,
      detail: "Ønsket via nettsiden – svar innen 24 timer",
      href: r.companyId ? `/admin/samples?company=${r.companyId}&request=${r.id}` : "/admin/orders",
      value: Math.round(avg * 0.35),
      minutes: 10,
    });
  for (const r of i.replies)
    t.push({
      key: `reply-${r.id}`,
      title: `Svar ${r.name}`,
      detail: "Har svart på e-posten din",
      href: `/admin/prospects/${r.id}`,
      value: Math.round((r.value ?? avg) * 0.3),
      minutes: 5,
    });
  if (i.samplesToApprove)
    t.push({
      key: "samples-approve",
      title: `Godkjenn ${i.samplesToApprove} før/etter-bilde${i.samplesToApprove > 1 ? "r" : ""}`,
      detail: "Ferdige og klare til å sendes",
      href: "/admin/samples",
      value: Math.round(avg * 0.25 * i.samplesToApprove),
      minutes: i.samplesToApprove,
    });
  if (i.samplesMissingEdit)
    t.push({
      key: "samples-edit",
      title: `Last opp redigert bilde (${i.samplesMissingEdit})`,
      detail: "Originalen er lagret, redigert versjon mangler",
      href: "/admin/samples",
      value: Math.round(avg * 0.2 * i.samplesMissingEdit),
      minutes: 10 * i.samplesMissingEdit,
    });
  for (const c of i.interestedWithoutDeal)
    t.push({
      key: `offer-${c.id}`,
      title: `Send tilbud til ${c.name}`,
      detail: "Interessert, men ingen avtale registrert",
      href: `/admin/prospects/${c.id}`,
      value: Math.round((c.value ?? avg) * 0.25),
      minutes: 10,
    });
  if (i.draftsToApprove)
    t.push({
      key: "drafts",
      title: `Godkjenn ${i.draftsToApprove} salgsmelding${i.draftsToApprove > 1 ? "er" : ""}`,
      detail: i.followUpDrafts ? `Herav ${i.followUpDrafts} oppfølginger` : "Viktigste øverst – kryss av og godkjenn",
      href: "/admin/outreach?tab=draft",
      value: Math.round(avg * 0.03 * i.draftsToApprove),
      minutes: Math.max(2, Math.ceil(i.draftsToApprove / 3)),
    });
  if (i.approvedUnsent && i.sendingEnabled)
    t.push({
      key: "send",
      title: `Send ${i.approvedUnsent} godkjente e-poster`,
      detail: "Sendes i bakgrunnen med pause mellom hver",
      href: "/admin/outreach?tab=approved",
      value: Math.round(avg * 0.02 * i.approvedUnsent),
      minutes: 1,
    });
  if (i.followUpsDue)
    t.push({
      key: "followups",
      title: `${i.followUpsDue} oppfølging${i.followUpsDue > 1 ? "er" : ""} har forfalt`,
      detail: "Ring, svar eller avslutt",
      href: "/admin",
      value: Math.round(avg * 0.05 * i.followUpsDue),
      minutes: 3 * i.followUpsDue,
    });
  if (i.marketingDrafts)
    t.push({
      key: "marketing",
      title: `Se over ${i.marketingDrafts} annonseutkast`,
      detail: "Godkjenn, avvis eller rediger",
      href: "/admin/marketing",
      value: 100,
      minutes: 5,
    });
  return t.sort((a, b) => b.value - a.value || a.minutes - b.minutes);
}
