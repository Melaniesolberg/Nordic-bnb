import type { Metadata } from "next";
import { SITE_URL } from "@/lib/utils";
import { pageHref, type Locale, type PageKey } from "@/i18n/config";
import { media } from "./media";

const OG_LOCALE: Record<Locale, string> = { no: "nb_NO", en: "en_US", es: "es_ES" };

/** Per-page, per-language metadata with hreflang alternates to the other languages. */
export function pageMetadata(
  locale: Locale,
  key: PageKey,
  { title, description, absoluteTitle = false }: { title: string; description: string; absoluteTitle?: boolean },
): Metadata {
  const canonical = pageHref(locale, key);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical,
      languages: {
        nb: pageHref("no", key),
        en: pageHref("en", key),
        es: pageHref("es", key),
        "x-default": pageHref("no", key),
      },
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${canonical}`,
      siteName: "Eiendomly",
      locale: OG_LOCALE[locale],
      type: "website",
      images: [{ url: media.shareImage, width: 1200, height: 630, alt: "Eiendomly" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [media.shareImage] },
  };
}
