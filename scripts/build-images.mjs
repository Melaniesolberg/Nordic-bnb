/**
 * Makes the responsive image files the site serves, from the masters in
 * assets/images/*.webp (and the founder photo). Masters are not deployed;
 * only the generated sizes are:
 *
 *   public/images/site/<name>-<width>.webp
 *
 * Widths match next.config.ts (deviceSizes / imageSizes) and the loader in
 * src/lib/image-loader.ts. Run after adding or replacing a master image:
 *
 *   node scripts/build-images.mjs
 *
 * If you replace an image, give the master a new name: the files are cached
 * for 30 days.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SRC = path.join(__dirname, "..", "assets", "images");
const DIR = path.join(__dirname, "..", "public", "images", "site");
const WIDTHS = [640, 828, 1080, 1280, 1600, 2048];
const SMALL = [96, 192, 256]; // founder portrait (shown at 96 px)

async function variants(src, name, widths, quality) {
  const meta = await sharp(src).metadata();
  let total = 0;
  const made = [];
  for (const w of widths) {
    // Every listed width gets a file so the loader never points at a missing
    // one; above the master's width the file is the master size (no upscale).
    const width = Math.min(w, meta.width);
    const out = path.join(DIR, `${name}-${w}.webp`);
    const info = await sharp(src).resize({ width }).webp({ quality, effort: 6, smartSubsample: true }).toFile(out);
    total += info.size;
    made.push(`${w}:${Math.round(info.size / 1000)}k`);
  }
  console.log(name.padEnd(24), made.join(" "));
  return total;
}

await (async () => {
  let total = 0;
  for (const f of fs.readdirSync(SRC)) {
    if (!/^[a-z-]+\.webp$/.test(f)) continue;
    total += await variants(path.join(SRC, f), f.replace(/\.webp$/, ""), WIDTHS, 72);
  }
  total += await variants(path.join(__dirname, "..", "public", "images", "melanie.jpg"), "melanie", SMALL, 80);
  console.log(`total ${(total / 1e6).toFixed(2)} MB`);
})();
