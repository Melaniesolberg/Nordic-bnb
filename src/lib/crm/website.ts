import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { extractEmails, normalizeDomain } from "@/lib/crm/normalize";

const USER_AGENT = "EiendomlyResearch/1.0 (+https://eiendomly.no)";
const MAX_BYTES = 1_500_000;

export interface WebsiteSnapshot {
  url: string;
  ok: boolean;
  blockedByRobots: boolean;
  title: string | null;
  text: string;
  /** Addresses that literally appear on the fetched pages, on the company's own domain. */
  emails: string[];
  pagesFetched: string[];
  /** The site has a contact form (a lawful channel to note, never auto-filled). */
  hasContactForm: boolean;
  /** Property photos shown on the public pages, for the AI's visual check. Kept in memory only. */
  photos: SitePhoto[];
  error?: string;
}

export interface SitePhoto {
  url: string;
  mediaType: "image/jpeg" | "image/png" | "image/webp";
  base64: string;
}

const PHOTO_MAX_BYTES = 4_500_000; // Claude's per-image limit is 5 MB
const PHOTO_MIN_BYTES = 15_000; // smaller files are icons and logos
const SKIP_IMAGE = /(logo|icon|favicon|sprite|avatar|badge|flag|payment|visa|mastercard|vipps|placeholder|blank|spinner|loader|emoji|social|facebook|instagram|linkedin|twitter|whatsapp|map[-_]?pin|signature)/i;

function isPrivateAddress(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    return v === "::1" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:127.");
  }
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127)
  );
}

/** Blocks SSRF: only public http(s) hosts on standard ports. */
async function assertPublicUrl(raw: string): Promise<URL> {
  const url = new URL(raw);
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Bare http/https er tillatt");
  if (url.port && !["80", "443"].includes(url.port)) throw new Error("Ugyldig port");
  if (url.username || url.password) throw new Error("Ugyldig adresse");
  const host = url.hostname;
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("Ugyldig vert");
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivateAddress(a.address))) throw new Error("Ugyldig vert");
  return url;
}

async function fetchBytes(
  url: string,
  accept: string,
  maxBytes: number,
): Promise<{ status: number; body: Buffer; finalUrl: string; contentType: string; truncated: boolean }> {
  let current = url;
  for (let hop = 0; hop < 4; hop++) {
    await assertPublicUrl(current);
    const res = await fetch(current, {
      redirect: "manual",
      headers: { "User-Agent": USER_AGENT, Accept: accept },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = new URL(res.headers.get("location")!, current).toString();
      continue;
    }
    const reader = res.body?.getReader();
    let received = 0;
    let truncated = false;
    const chunks: Uint8Array[] = [];
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        received += value.byteLength;
        chunks.push(value);
        if (received > maxBytes) {
          truncated = true;
          await reader.cancel();
          break;
        }
      }
    }
    return {
      status: res.status,
      body: Buffer.concat(chunks),
      finalUrl: current,
      contentType: (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase(),
      truncated,
    };
  }
  throw new Error("For mange omdirigeringer");
}

async function fetchText(url: string): Promise<{ status: number; body: string; finalUrl: string }> {
  const r = await fetchBytes(url, "text/html,text/plain;q=0.9", MAX_BYTES);
  return { status: r.status, body: new TextDecoder("utf-8", { fatal: false }).decode(r.body), finalUrl: r.finalUrl };
}

/** Very small robots.txt check for our user agent and "*". */
function robotsAllows(robots: string, path: string): boolean {
  let applies = false;
  const disallows: string[] = [];
  for (const line of robots.split(/\r?\n/)) {
    const [k, ...rest] = line.split(":");
    const key = k?.trim().toLowerCase();
    const value = rest.join(":").trim();
    if (key === "user-agent") applies = value === "*" || value.toLowerCase().includes("eiendomlyresearch");
    else if (applies && key === "disallow" && value) disallows.push(value);
  }
  return !disallows.some((d) => path.startsWith(d));
}

export function htmlToText(html: string): { title: string | null; text: string } {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/\s+/g, " ").trim() ?? null;
  const text = html
    .replace(/<(script|style|noscript|svg|iframe)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
  return { title, text };
}

/**
 * Reads the public homepage and, if linked, one contact/about page. Respects
 * robots.txt. Returns only text that is actually on the pages.
 */
export async function snapshotWebsite(website: string, opts: { photos?: number } = {}): Promise<WebsiteSnapshot> {
  const domain = normalizeDomain(website);
  const empty: WebsiteSnapshot = {
    url: website, ok: false, blockedByRobots: false, title: null, text: "", emails: [], pagesFetched: [], hasContactForm: false, photos: [],
  };
  if (!domain) return { ...empty, error: "Ugyldig nettadresse" };
  const base = new URL(/^https?:\/\//i.test(website) ? website : `https://${website}`);

  // robots.txt is respected for every address we read, pages and images alike.
  const robotsCache = new Map<string, string>();
  const allowed = async (url: URL) => {
    if (!robotsCache.has(url.origin)) {
      let body = "";
      try {
        const r = await fetchText(new URL("/robots.txt", url.origin).toString());
        if (r.status === 200) body = r.body;
      } catch {
        // No robots.txt: allowed.
      }
      robotsCache.set(url.origin, body);
    }
    return robotsAllows(robotsCache.get(url.origin)!, url.pathname || "/");
  };

  try {
    if (!(await allowed(base))) {
      return { ...empty, blockedByRobots: true, error: "Nettstedet ber roboter om å ikke lese sidene (robots.txt)" };
    }
    const home = await fetchText(base.toString());
    if (home.status >= 400) return { ...empty, error: `Nettstedet svarte ${home.status}` };
    const pages = [home.finalUrl];
    const htmlByPage: string[] = [home.body];

    // Up to two more pages on the same site: contact/about, and one page
    // that lists properties (portfolio size and the photos they publish).
    const links = [...home.body.matchAll(/href=["']([^"'#]+)["']/gi)].map((m) => m[1]);
    const wanted = [
      links.find((h) => /kontakt|contact|om-oss|about/i.test(h)),
      links.find((h) => /(utleie|leilighet|hytte|bolig|eiendom|objekt|propert|apartment|rooms|overnatting|accommodation|til-salgs|for-sale)/i.test(h) && !/kontakt|contact/i.test(h)),
    ];
    for (const link of wanted) {
      if (!link) continue;
      try {
        const u = new URL(link, home.finalUrl);
        if (normalizeDomain(u.hostname) !== domain || pages.includes(u.toString()) || !(await allowed(u))) continue;
        const page = await fetchText(u.toString());
        if (page.status < 400) {
          htmlByPage.push(page.body);
          pages.push(page.finalUrl);
        }
      } catch {
        // Ignore a broken link.
      }
    }

    const html = htmlByPage.join("\n");
    const { title, text } = htmlToText(html);
    const emails = extractEmails(html).filter((e) => normalizeDomain(e) === domain);
    const hasContactForm = /<form[\s\S]{0,4000}?(type=["']email["']|name=["'](e-?post|email|epost)["'])/i.test(html);

    const photos: SitePhoto[] = [];
    const max = opts.photos ?? 0;
    if (max > 0) {
      for (const candidate of imageCandidates(htmlByPage, pages).slice(0, max * 3)) {
        if (photos.length >= max) break;
        try {
          const u = new URL(candidate);
          if (!(await allowed(u))) continue;
          const img = await fetchBytes(u.toString(), "image/jpeg,image/png,image/webp", PHOTO_MAX_BYTES);
          if (img.status >= 400 || img.truncated || img.body.length < PHOTO_MIN_BYTES) continue;
          const mediaType = img.contentType === "image/jpg" ? "image/jpeg" : img.contentType;
          if (mediaType !== "image/jpeg" && mediaType !== "image/png" && mediaType !== "image/webp") continue;
          photos.push({ url: img.finalUrl, mediaType, base64: img.body.toString("base64") });
        } catch {
          // Skip images that cannot be read.
        }
      }
    }

    return {
      url: home.finalUrl, ok: true, blockedByRobots: false, title, text: text.slice(0, 12000), emails, pagesFetched: pages, hasContactForm, photos,
    };
  } catch (err) {
    return { ...empty, error: err instanceof Error ? err.message : "Kunne ikke hente nettstedet" };
  }
}

/**
 * Photo URLs shown on the given pages, best guesses first: Open Graph
 * images, then <img> tags (largest srcset entry). Logos, icons and SVGs are
 * skipped. Pure, so it can be tested.
 */
export function imageCandidates(htmlByPage: string[], pageUrls: string[]): string[] {
  const out: string[] = [];
  const add = (raw: string | undefined, page: string) => {
    if (!raw || raw.startsWith("data:")) return;
    try {
      const u = new URL(raw.trim().replace(/&amp;/g, "&"), page);
      if (!["http:", "https:"].includes(u.protocol)) return;
      if (/\.(svg|gif|ico)(\?|$)/i.test(u.pathname) || SKIP_IMAGE.test(u.pathname)) return;
      const key = u.toString();
      if (!out.includes(key)) out.push(key);
    } catch {
      // Not a URL.
    }
  };
  htmlByPage.forEach((html, i) => {
    const page = pageUrls[i] ?? pageUrls[0];
    for (const m of html.matchAll(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/gi)) add(m[1], page);
    for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
      const tag = m[0];
      if (SKIP_IMAGE.test(tag.match(/(?:class|alt|id)=["']([^"']*)["']/i)?.[1] ?? "")) continue;
      const srcset = tag.match(/\s(?:data-)?srcset=["']([^"']+)["']/i)?.[1];
      const largest = srcset
        ?.split(",")
        .map((part) => part.trim().split(/\s+/))
        .map(([url, size]) => ({ url, w: Number.parseInt(size ?? "0", 10) || 0 }))
        .sort((a, b) => b.w - a.w)[0]?.url;
      add(largest ?? tag.match(/\s(?:data-src|data-lazy-src|src)=["']([^"']+)["']/i)?.[1], page);
    }
  });
  return out;
}
