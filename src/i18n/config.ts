export const locales = ["no", "en", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "no";

export const localeLabels: Record<Locale, string> = {
  no: "Norsk",
  en: "English",
  es: "Español",
};

export const localeFlags: Record<Locale, string> = {
  no: "🇳🇴",
  en: "🇬🇧",
  es: "🇪🇸",
};

export const htmlLang: Record<Locale, string> = {
  no: "nb",
  en: "en",
  es: "es",
};

/** Norwegian is served unprefixed at "/"; English lives under "/en", Spanish under "/es". */
export function localeHref(locale: Locale, path = "/"): string {
  const clean = path === "/" ? "" : path;
  if (locale === defaultLocale) return clean || "/";
  return `/${locale}${clean}`;
}

/** Pages whose URL slug differs between the languages. */
export const pageSlugs = {
  home: { no: "", en: "", es: "" },
  photoBoost: { no: "bildeloft", en: "photo-boost", es: "mejora-de-fotos" },
  virtualStaging: { no: "digital-styling", en: "virtual-staging", es: "home-staging-virtual" },
  saleBoost: { no: "salgsloftet", en: "sale-boost", es: "impulso-de-venta" },
  photography: { no: "boligfoto", en: "property-photography", es: "fotografia-inmobiliaria" },
  order: { no: "bestill", en: "order", es: "pedido" },
  thanks: { no: "takk", en: "thanks", es: "gracias" },
  privacy: { no: "personvern", en: "privacy", es: "privacidad" },
  terms: { no: "vilkar", en: "terms", es: "condiciones" },
  cookies: { no: "cookies", en: "cookies", es: "cookies" },
} as const satisfies Record<string, Record<Locale, string>>;

export type PageKey = keyof typeof pageSlugs;
export type ServiceKey = "photoBoost" | "virtualStaging" | "saleBoost" | "photography";
/** Services with a fixed price, shown as cards on the homepage. */
export type PricedServiceKey = Exclude<ServiceKey, "photography">;

export function pageHref(locale: Locale, key: PageKey): string {
  const slug = pageSlugs[key][locale];
  return localeHref(locale, slug ? `/${slug}` : "/");
}
