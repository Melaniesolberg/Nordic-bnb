"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { locales, localeFlags, pageHref, type Locale, type PageKey } from "@/i18n/config";

/**
 * A small strip at the top for visitors whose browser language is another of
 * the site's languages: "¿Ver esta página en español?". It never redirects –
 * search engines and people who chose this language keep the page they asked
 * for – and once dismissed or followed it stays away.
 */

const STORAGE_KEY = "eiendomly-language-hint";

const COPY: Record<Locale, { text: string; cta: string; close: string }> = {
  no: { text: "Se denne siden på norsk?", cta: "Se på norsk", close: "Lukk" },
  en: { text: "View this page in English?", cta: "View in English", close: "Close" },
  es: { text: "¿Ver esta página en español?", cta: "Ver en español", close: "Cerrar" },
};

/** Browser language codes to the site's locales. */
function toLocale(tag: string): Locale | null {
  const base = tag.toLowerCase().split("-")[0];
  if (base === "nb" || base === "nn" || base === "no") return "no";
  return (locales as readonly string[]).includes(base) ? (base as Locale) : null;
}

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function dismissed(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function dismiss() {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Storage blocked: the strip still closes for this page view.
  }
  hiddenThisView = true;
  listeners.forEach((l) => l());
}

let hiddenThisView = false;

/** The visitor's preferred site language, or null. A string, so the snapshot is stable. */
function preferredLocale(): Locale | null {
  if (hiddenThisView || dismissed()) return null;
  const tags = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of tags) {
    const l = toLocale(tag ?? "");
    if (l) return l;
  }
  return null;
}

export default function LanguageHint({ locale, pageKey }: { locale: Locale; pageKey: PageKey }) {
  const preferred = useSyncExternalStore(subscribe, preferredLocale, () => null);
  if (!preferred || preferred === locale) return null;
  const copy = COPY[preferred];

  return (
    <div lang={preferred === "no" ? "nb" : preferred} className="bg-charcoal text-ivory">
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-5 py-2 text-[0.85rem] sm:px-8 lg:px-12">
        <span aria-hidden>{localeFlags[preferred]}</span>
        <p className="min-w-0 flex-1 leading-snug text-ivory/85">{copy.text}</p>
        <Link
          href={pageHref(preferred, pageKey)}
          onClick={dismiss}
          className="shrink-0 rounded-full bg-coral px-3.5 py-1 text-[0.8rem] font-medium text-ivory transition-colors hover:bg-ivory hover:text-charcoal"
        >
          {copy.cta}
        </Link>
        <button
          type="button"
          onClick={dismiss}
          aria-label={copy.close}
          className="shrink-0 p-1 text-ivory/60 transition-colors hover:text-coral"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
            <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
