import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/ui/reveal";
import Eyebrow from "@/components/ui/eyebrow";
import Magnetic from "@/components/ui/magnetic-button";
import { pageHref, type Locale } from "@/i18n/config";
import type { PhotographyTeaserContent } from "@/content/types";

/** On-site photography and 360° tours: price on request, two regions. */
export default function PhotographyTeaser({
  locale,
  content,
  imageSrc,
}: {
  locale: Locale;
  content: PhotographyTeaserContent;
  imageSrc: string;
}) {
  return (
    <section id="boligfoto" className="relative scroll-mt-20 bg-ivory py-24 sm:py-32 lg:py-40">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
        <Reveal className="lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
            <Image src={imageSrc} alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-6">
          <Eyebrow>{content.eyebrow}</Eyebrow>
          <h2 className="font-serif-display text-display-md mt-6 max-w-xl text-charcoal">{content.heading}</h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-charcoal/70 sm:text-lg">{content.body}</p>

          <ul className="mt-8 space-y-4">
            {content.regions.map((r) => (
              <li key={r.name} className="flex items-start gap-3">
                <svg className="mt-1 h-4 w-4 shrink-0 text-coral" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M8 15s5-4.6 5-8.5A5 5 0 0 0 3 6.5C3 10.4 8 15 8 15Z" stroke="currentColor" strokeWidth="1.4" />
                  <circle cx="8" cy="6.5" r="1.8" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                <span className="text-base leading-relaxed text-charcoal/75">
                  <span className="font-medium text-charcoal">{r.name}</span> – {r.detail}
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-8 text-sm leading-relaxed text-charcoal/65">{content.note}</p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Magnetic>
              <Link
                href={`${pageHref(locale, "order")}?service=photography`}
                className="inline-flex items-center rounded-full bg-charcoal px-7 py-4 text-sm font-medium tracking-wide text-ivory transition-colors hover:bg-coral"
              >
                {content.cta}
              </Link>
            </Magnetic>
            <Link
              href={pageHref(locale, "photography")}
              className="text-sm font-medium text-coral-deep underline-offset-4 hover:underline"
            >
              {content.link} <span aria-hidden>→</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
