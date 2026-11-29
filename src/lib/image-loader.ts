/**
 * next/image loader for the site's photos. Every size is a ready-made WebP
 * file in public/images/site (made by scripts/build-images.cjs), so images
 * are plain static files on Netlify's CDN: no resizing or format conversion
 * happens when a visitor opens the page.
 *
 *   /images/site/living-after.webp + width 828  ->  /images/site/living-after-828.webp
 *
 * Anything else (SVG placeholders) is served as is.
 */
const WIDTHS = [640, 828, 1080, 1280, 1600, 2048];
const SMALL = [96, 192, 256];

const pick = (list: number[], width: number) => list.find((w) => w >= width) ?? list[list.length - 1];

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  const photo = /^\/images\/site\/([a-z-]+)\.webp$/.exec(src);
  if (photo) return `/images/site/${photo[1]}-${pick(WIDTHS, width)}.webp`;
  if (src === "/images/melanie.jpg") return `/images/site/melanie-${pick(SMALL, width)}.webp`;
  return src;
}
