import type { Media } from "@/payload-types";

import { isPopulatedMedia } from "./utils";

/** Bitmaps whose empty margins /api/partner-logos can cut off. SVGs and GIFs are shown as they are. */
const TRIMMABLE = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
]);

export function isTrimmableLogo(logo: Media) {
  return logo.filename != null && TRIMMABLE.has(logo.mimeType ?? "");
}

/**
 * Address of a partner's logo for the white tiles. Many uploaded logos carry wide transparent or
 * white margins, which `object-contain` scales with the logo and so leaves it small; bitmaps are
 * served without them by /api/partner-logos. The last segment is the file's save time, so a
 * replaced logo gets a new address and no cache shows the old one.
 */
export function partnerLogoUrl(logo: Media | string | null | undefined) {
  if (!isPopulatedMedia(logo)) {
    return "";
  }
  if (!isTrimmableLogo(logo)) {
    return logo.url ?? "";
  }
  return `/api/partner-logos/${logo.id}/${Date.parse(logo.updatedAt).toString()}`;
}
