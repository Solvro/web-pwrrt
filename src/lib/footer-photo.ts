import "server-only";
import sharp from "sharp";

/** Shown at 145 px in the footer, twice that on sharp screens. */
const SIZE = 290;
const CIRCLE = Buffer.from(
  `<svg width="${String(SIZE)}" height="${String(SIZE)}"><circle cx="50%" cy="50%" r="50%"/></svg>`,
);
const MAX_PIXELS = 40_000_000;

/**
 * A round photo for the e-mail footer. Outlook ignores rounded corners set in CSS, so the circle is
 * part of the picture. The file is encoded again, which also drops its metadata (e.g. location).
 * Throws when the file is not an image.
 */
export async function roundFooterPhoto(file: Buffer): Promise<Buffer> {
  return sharp(file, { limitInputPixels: MAX_PIXELS })
    .rotate()
    .resize(SIZE, SIZE, { fit: "cover" })
    .composite([{ input: CIRCLE, blend: "dest-in" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}
