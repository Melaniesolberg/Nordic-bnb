import localFont from "next/font/local";

// Self-hosted (from @fontsource-variable, SIL OFL) so production builds never
// depend on reaching Google Fonts – a failed fetch there used to break deploys.
//
// Fraunces is trimmed to the axes the site uses (opsz, wght): SOFT and WONK
// are fixed at their defaults (0 / 1), which renders pixel-identically and
// makes the files ~45 % smaller.

export const fraunces = localFont({
  src: [{ path: "../fonts/fraunces-latin-full-normal.woff2", style: "normal", weight: "100 900" }],
  variable: "--font-fraunces",
  display: "swap",
});

// Italic is only used further down the page, so it is not preloaded: it
// would otherwise compete with the first image for bandwidth on mobile.
export const frauncesItalic = localFont({
  src: [{ path: "../fonts/fraunces-latin-full-italic.woff2", style: "italic", weight: "100 900" }],
  variable: "--font-fraunces-italic",
  display: "swap",
  preload: false,
});

export const inter = localFont({
  src: [{ path: "../fonts/inter-latin-wght-normal.woff2", style: "normal", weight: "100 900" }],
  variable: "--font-inter",
  display: "swap",
});
