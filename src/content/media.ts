/**
 * Site imagery. Each entry names a photo; the actual files are ready-made
 * WebP sizes in public/images/site (e.g. living-after-828.webp), made from
 * the masters in assets/images by scripts/build-images.mjs and picked per
 * screen width by src/lib/image-loader.ts. They are plain static files on
 * the site's own CDN: nothing is converted or fetched from elsewhere.
 *
 * The scroll-scrubbed hero videos stay on Higgsfield's CDN: they are large,
 * streamed with range requests, and only start loading after the page.
 */
const UPLOADS = "https://d2ol7oe51mr4n9.cloudfront.net/user_3IoUHDHJ3bn5M2naOproHddtTuf";
const IMG = "/images/site";

export const media = {
  // Scroll-scrubbed hero: drone glide toward a timber house above a fjord,
  // ending inside the living room. Encoded 1080p, keyframe every 8 frames,
  // +faststart so per-frame seeking stays cheap. Poster = its first frame.
  heroVideo: `${UPLOADS}/8c205a3b-2025-4389-adc4-f7e025c752b8.mp4`,
  // 1280px, keyframe every 6 frames: lighter and smoother to scrub on phones.
  heroVideoMobile: `${UPLOADS}/8054de05-1db7-46f7-a811-d513256757e1.mp4`,
  heroPoster: `${IMG}/hero-poster.webp`,
  /** JPG for link previews (some apps don't show WebP). */
  shareImage: `${IMG}/og.jpg`,

  // Same living room before and after enhancement (the "before" was made
  // from the "after" by reference editing, so layout and furniture match).
  livingBefore: `${IMG}/living-before.webp`,
  livingAfter: `${IMG}/living-after.webp`,

  stagedLiving: `${IMG}/staged-living.webp`,
  // Same room, empty vs. digitally staged – aligned pair for the staging slider.
  emptyLiving: `${IMG}/empty-living.webp`,
  stagedLivingAligned: `${IMG}/staged-living-aligned.webp`,
  kitchenRefresh: `${IMG}/kitchen-refresh.webp`,

  stepPhone: `${IMG}/step-phone.webp`,
  stepEditing: `${IMG}/step-editing.webp`,
  stepListing: `${IMG}/step-listing.webp`,

  audienceCabin: `${IMG}/audience-cabin.webp`,
  audienceRental: `${IMG}/audience-rental.webp`,
  audienceSeller: `${IMG}/audience-seller.webp`,
  audienceAgent: `${IMG}/audience-agent.webp`,
  audienceHotel: `${IMG}/audience-hotel.webp`,

  harbourTown: `${IMG}/harbour-town.webp`,
  houseDusk: `${IMG}/house-dusk.webp`,

  founderPhoto: "/images/melanie.jpg",
} as const;
