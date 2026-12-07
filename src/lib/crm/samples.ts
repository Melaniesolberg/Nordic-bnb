import sharp from "sharp";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { crmEnv } from "@/lib/crm/config";
import { LABEL_AFTER_PNG, LABEL_BEFORE_PNG, LABEL_FOOTER_PNG } from "@/lib/crm/sample-labels";

/**
 * Free sample before/after images.
 *
 * Rules (also enforced in the database): a sample is only made from a photo
 * the company sent us, or one they gave written permission to use. The
 * edited version is made by Eiendomly (by hand or with our usual tools) and
 * uploaded here; the system builds the labelled side-by-side image, which
 * must be approved before it can be attached to an e-mail.
 *
 * Files live in the private Supabase Storage bucket «samples». Only the
 * server touches it, with the service role, after checking the admin session.
 */

export const SAMPLE_BUCKET = "samples";
export const SAMPLE_MAX_BYTES = 5_500_000; // Netlify accepts ~6 MB per request
export const SAMPLE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/** Storage access for the server only (service role). Callers check the admin session first. */
export function sampleStorage(): SupabaseClient {
  if (!crmEnv.supabaseUrl || !crmEnv.supabaseServiceRoleKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY er ikke satt.");
  return createClient(crmEnv.supabaseUrl, crmEnv.supabaseServiceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function checkUpload(file: File | null): string | null {
  if (!file || file.size === 0) return "Velg et bilde.";
  if (file.size > SAMPLE_MAX_BYTES) return "Bildet er for stort (maks 5,5 MB). Ta et skjermbilde eller eksporter mindre.";
  if (!(SAMPLE_TYPES as readonly string[]).includes(file.type)) return "Bare JPG, PNG eller WebP.";
  return null;
}

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function uploadSampleFile(storage: SupabaseClient, sampleId: string, kind: "original" | "edited", file: File): Promise<string> {
  const path = `${sampleId}/${kind}.${EXT[file.type] ?? "jpg"}`;
  const { error } = await storage.storage
    .from(SAMPLE_BUCKET)
    .upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type, upsert: true });
  if (error) throw new Error(`Opplasting feilet: ${error.message}`);
  return path;
}

export async function downloadSampleFile(storage: SupabaseClient, path: string): Promise<Buffer> {
  const { data, error } = await storage.storage.from(SAMPLE_BUCKET).download(path);
  if (error || !data) throw new Error(`Fant ikke filen: ${error?.message ?? path}`);
  return Buffer.from(await data.arrayBuffer());
}

export async function signedSampleUrls(storage: SupabaseClient, paths: string[], seconds = 3600): Promise<Record<string, string>> {
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return {};
  const { data } = await storage.storage.from(SAMPLE_BUCKET).createSignedUrls(unique, seconds);
  const out: Record<string, string> = {};
  for (const row of data ?? []) if (row.path && row.signedUrl) out[row.path] = row.signedUrl;
  return out;
}

/**
 * Side-by-side «FØR» / «ETTER · digitalt bearbeidet» image with a small
 * Eiendomly footer. The «after» photo is fitted to exactly the same frame as
 * the «before» photo, so the comparison is honest.
 */
export async function makeComposite(before: Buffer, after: Buffer): Promise<Buffer> {
  const left = await sharp(before)
    .rotate()
    .resize({ width: 1400, height: 1050, fit: "inside", withoutEnlargement: true })
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = left.info;
  const right = await sharp(after).rotate().resize({ width: w, height: h, fit: "cover", position: "centre" }).toBuffer();

  const gap = 12;
  const footerH = 56;
  const label = async (b64: string, maxWidth: number) => {
    const img = sharp(Buffer.from(b64, "base64"));
    const meta = await img.metadata();
    // Labels are rendered at 2x; scale to ~3 % of the photo height.
    const target = Math.max(24, Math.round(h * 0.045));
    const scaled = await img.resize({ height: target, width: maxWidth, fit: "inside" }).png().toBuffer({ resolveWithObject: true });
    return { buf: scaled.data, width: scaled.info.width, height: scaled.info.height, original: meta.width };
  };
  const pad = Math.round(h * 0.03);
  const lb = await label(LABEL_BEFORE_PNG, w - 2 * pad);
  const la = await label(LABEL_AFTER_PNG, w - 2 * pad);
  const lf = await label(LABEL_FOOTER_PNG, 2 * w);

  return sharp({ create: { width: 2 * w + gap, height: h + footerH, channels: 3, background: "#f6f1e8" } })
    .composite([
      { input: left.data, left: 0, top: 0 },
      { input: right, left: w + gap, top: 0 },
      { input: lb.buf, left: pad, top: pad },
      { input: la.buf, left: w + gap + pad, top: pad },
      { input: lf.buf, left: Math.round((2 * w + gap - lf.width) / 2), top: h + Math.round((footerH - lf.height) / 2) },
    ])
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
}

export async function storeComposite(storage: SupabaseClient, sampleId: string, image: Buffer): Promise<string> {
  const path = `${sampleId}/for-og-etter.jpg`;
  const { error } = await storage.storage.from(SAMPLE_BUCKET).upload(path, image, { contentType: "image/jpeg", upsert: true });
  if (error) throw new Error(`Kunne ikke lagre før/etter-bildet: ${error.message}`);
  return path;
}
