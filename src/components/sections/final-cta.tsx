"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import Reveal from "@/components/ui/reveal";
import Eyebrow from "@/components/ui/eyebrow";
import Magnetic from "@/components/ui/magnetic-button";
import { pageHref, type Locale } from "@/i18n/config";
import { CONTACT } from "@/lib/utils";
import type { FinalCtaContent } from "@/content/types";

const FORM_NAME = "bestilling";

const inputClasses =
  "w-full border-b border-ivory/25 bg-transparent py-3 text-ivory placeholder:text-ivory/50 focus:border-coral focus:outline-none transition-colors";
const labelClasses = "eyebrow mb-2 block text-ivory/55";

/**
 * Pre-selects the service from a `?service=` link (from a service page) and
 * fills the hidden UTM fields. Writes to the DOM directly so the form stays
 * plain HTML and needs no extra React state.
 */
function FormHydrate({ onReady }: { onReady: (form: HTMLFormElement) => void }) {
  const searchParams = useSearchParams();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const service = searchParams.get("service");
    const select = form.querySelector<HTMLSelectElement>('select[name="service"]');
    if (select && service && [...select.options].some((o) => o.dataset.key === service)) {
      select.value = [...select.options].find((o) => o.dataset.key === service)!.value;
    }
    for (const key of ["utm_source", "utm_medium", "utm_campaign"]) {
      const field = form.querySelector<HTMLInputElement>(`input[name="${key}"]`);
      if (field) field.value = searchParams.get(key) ?? "";
    }
    onReady(form);
  }, [searchParams, onReady]);

  return <span ref={ref} hidden />;
}

export default function FinalCta({
  locale,
  finalCta,
  imageSrc,
  headingAs = "h2",
}: {
  locale: Locale;
  finalCta: FinalCtaContent;
  imageSrc: string;
  /** The order page renders this section as its main heading. */
  headingAs?: "h1" | "h2";
}) {
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  // Private customers ordering a one-off service must accept that work starts
  // right away and the right of withdrawal ends on delivery (angrerettloven § 22 a).
  const [askWithdrawal, setAskWithdrawal] = useState(false);
  // A photo shoot is a request for a quote: no photos to link to yet, nothing
  // bought, so the form asks about the property instead.
  const [photography, setPhotography] = useState(false);
  const updateForm = useCallback((form: HTMLFormElement) => {
    const type = (form.elements.namedItem("customer_type") as HTMLSelectElement | null)?.value ?? "";
    const serviceSelect = form.elements.namedItem("service") as HTMLSelectElement | null;
    const serviceKey = serviceSelect?.selectedOptions[0]?.dataset.key ?? "";
    const isPrivate = finalCta.form.privateCustomerTypes.includes(type);
    const isPlan = serviceKey === "brokerPlan" || serviceKey === "managerPlan";
    // A free sample is not a purchase, so there is no right of withdrawal to waive.
    setAskWithdrawal(isPrivate && !isPlan && serviceKey !== "freeSample" && serviceKey !== "photography");
    setPhotography(serviceKey === "photography");
  }, [finalCta.form.privateCustomerTypes]);
  const f = finalCta.form.fields;
  const Heading = headingAs;

  // Netlify Forms on the Next.js runtime only accepts submissions posted to a
  // static file, so this posts to the blueprint in public/__forms.html.
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = new URLSearchParams(new FormData(form) as unknown as Record<string, string>);
    const serviceKey = (form.elements.namedItem("service") as HTMLSelectElement | null)?.selectedOptions[0]?.dataset.key;
    // Separate thank-you URLs let Google Ads count free samples, orders and
    // quote requests (photo shoots) as different conversions.
    const type = serviceKey === "freeSample" ? "sample" : serviceKey === "photography" ? "quote" : "order";
    setStatus("submitting");
    try {
      const res = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      if (!res.ok) throw new Error(`form_submit_${res.status}`);
      // Full page load (not client-side navigation) so the Google and Meta
      // tags register the thank-you page as a conversion.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load is intended here
      window.location.assign(`${pageHref(locale, "thanks")}?type=${type}`);
    } catch {
      setStatus("error");
    }
  }

  return (
    <section
      id="contact"
      className={`relative overflow-hidden bg-charcoal grain ${
        headingAs === "h1" ? "pb-24 pt-36 sm:pb-32 sm:pt-44" : "py-24 sm:py-32 lg:py-40"
      }`}
    >
      <div className="absolute inset-0 opacity-35">
        <Image src={imageSrc} alt="" fill sizes="100vw" className="object-cover" preload={headingAs === "h1"} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-charcoal via-charcoal/90 to-charcoal" />
      <div
        className="absolute inset-0 opacity-60"
        style={{ background: "radial-gradient(80% 60% at 15% 0%, rgba(224,83,46,0.16) 0%, transparent 60%)" }}
      />
      <div className="relative mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Reveal immediate={headingAs === "h1"}>
              <Eyebrow tone="light">{finalCta.eyebrow}</Eyebrow>
              <Heading className="font-serif-display text-display-md mt-6 text-ivory">{finalCta.heading}</Heading>
              <p className="mt-7 max-w-md text-base leading-relaxed text-ivory/60 sm:text-lg">{finalCta.subline}</p>
              <a
                href={`mailto:${CONTACT.email}`}
                className="mt-6 inline-block text-sm text-ivory/55 transition-colors hover:text-coral"
              >
                {CONTACT.email}
              </a>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={0.15} immediate={headingAs === "h1"}>
              <div id="contact-form" className="scroll-mt-28 rounded-md border border-ivory/10 bg-charcoal-soft p-6 sm:p-10">
                <form
                  name={FORM_NAME}
                  method="POST"
                  data-netlify="true"
                  data-netlify-honeypot="bot-field"
                  onSubmit={handleSubmit}
                  onChange={(e) => updateForm(e.currentTarget)}
                  className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2"
                >
                  <input type="hidden" name="form-name" value={FORM_NAME} />
                  <input type="hidden" name="language" value={locale} />
                  <input type="hidden" name="utm_source" />
                  <input type="hidden" name="utm_medium" />
                  <input type="hidden" name="utm_campaign" />
                  <p hidden>
                    <label>
                      Ikke fyll ut dette feltet: <input name="bot-field" tabIndex={-1} autoComplete="off" />
                    </label>
                  </p>
                  <Suspense fallback={null}>
                    <FormHydrate onReady={updateForm} />
                  </Suspense>

                  <div>
                    <label className={labelClasses} htmlFor="name">{f.name}</label>
                    <input id="name" name="name" required autoComplete="name" className={inputClasses} />
                  </div>
                  <div>
                    <label className={labelClasses} htmlFor="email">{f.email}</label>
                    <input id="email" name="email" type="email" required autoComplete="email" className={inputClasses} />
                  </div>
                  <div>
                    <label className={labelClasses} htmlFor="customer_type">{f.customerType}</label>
                    <select id="customer_type" name="customer_type" required defaultValue="" className={`${inputClasses} appearance-none`}>
                      <option value="" disabled className="bg-charcoal-soft">{finalCta.form.selectPlaceholder}</option>
                      {finalCta.form.customerTypes.map((t) => (
                        <option key={t} value={t} className="bg-charcoal-soft">{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClasses} htmlFor="service">{f.service}</label>
                    <select id="service" name="service" required defaultValue="" className={`${inputClasses} appearance-none`}>
                      <option value="" disabled className="bg-charcoal-soft">{finalCta.form.selectPlaceholder}</option>
                      {finalCta.form.serviceOptions.map((s) => (
                        <option key={s.key} value={s.label} data-key={s.key} className="bg-charcoal-soft">{s.label}</option>
                      ))}
                    </select>
                  </div>
                  {!photography && (
                    <div className="sm:col-span-2">
                      <label className={labelClasses} htmlFor="photos_link">{f.photosLink}</label>
                      <input
                        id="photos_link"
                        name="photos_link"
                        type="url"
                        required
                        placeholder="https://"
                        aria-describedby="photos_link_help"
                        className={inputClasses}
                      />
                      <p id="photos_link_help" className="mt-2 text-xs leading-relaxed text-ivory/50">{f.photosLinkHelp}</p>
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <label className={labelClasses} htmlFor="message">{photography ? f.photographyMessage : f.message}</label>
                    <textarea
                      id="message"
                      name="message"
                      rows={photography ? 4 : 3}
                      required={photography}
                      aria-describedby={photography ? "message_help" : undefined}
                      className={`${inputClasses} resize-none`}
                    />
                    {photography && (
                      <p id="message_help" className="mt-2 text-xs leading-relaxed text-ivory/50">{f.photographyHelp}</p>
                    )}
                  </div>

                  {!photography && (
                    <label className="flex items-start gap-3 text-sm leading-relaxed text-ivory/75 sm:col-span-2">
                      <input type="checkbox" name="rights_confirmed" value="ja" required className="mt-1 accent-coral" />
                      {f.rights}
                    </label>
                  )}
                  {askWithdrawal && (
                    <label className="flex items-start gap-3 text-sm leading-relaxed text-ivory/75 sm:col-span-2">
                      <input type="checkbox" name="withdrawal_consent" value="ja" required className="mt-1 accent-coral" />
                      <span>
                        {f.withdrawal}{" "}
                        <a href={pageHref(locale, "terms")} className="underline underline-offset-2 hover:text-ivory">
                          {{ no: "Se vilkår", en: "See terms", es: "Ver condiciones" }[locale]}
                        </a>
                      </span>
                    </label>
                  )}
                  <label className="flex items-start gap-3 text-sm leading-relaxed text-ivory/60 sm:col-span-2">
                    <input type="checkbox" name="marketing_consent" value="ja" className="mt-1 accent-coral" />
                    {f.marketing}
                  </label>

                  <div className="mt-2 sm:col-span-2">
                    <Magnetic>
                      <button
                        type="submit"
                        disabled={status === "submitting"}
                        className="inline-flex items-center rounded-full bg-coral px-8 py-4 text-sm font-medium tracking-wide text-ivory transition-colors hover:bg-coral-deep disabled:opacity-60"
                      >
                        {status === "submitting" ? "…" : finalCta.form.submit}
                      </button>
                    </Magnetic>
                    {!photography && (
                      <p className="mt-5 text-sm font-medium leading-relaxed text-ivory/85">{finalCta.form.trustNote}</p>
                    )}
                    <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-ivory/55">
                      <svg viewBox="0 0 24 24" fill="none" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral-soft" aria-hidden>
                        <path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                      </svg>
                      <span>
                        {finalCta.form.privacyNote}{" "}
                        <a href={pageHref(locale, "privacy")} className="underline underline-offset-2 hover:text-ivory">
                          {finalCta.form.privacyLink}
                        </a>
                      </span>
                    </p>
                    {status === "error" && (
                      <p role="alert" className="mt-4 text-sm text-coral-soft">
                        {finalCta.form.errorMessage}{" "}
                        <a href={`mailto:${CONTACT.email}`} className="underline">{CONTACT.email}</a>.
                      </p>
                    )}
                  </div>
                </form>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
