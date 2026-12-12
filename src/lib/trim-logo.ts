import "server-only";
import sharp from "sharp";

/** Longest side of a served logo: tiles are at most ~600 px wide, twice that on sharp screens. */
const MAX_SIDE = 1600;
/** Fainter pixels, or lighter ones on every channel, look like the white tile behind them. */
const MIN_ALPHA = 16;
const NEAR_WHITE = 235;
/** Room left around the logo, as a share of its longer side, so soft edges are not cut. */
const MARGIN = 0.01;

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The smallest box holding every pixel that shows on white, or `null` when nothing does. */
function visibleBox(
  pixels: Buffer,
  width: number,
  height: number,
  channels: number,
): Box | null {
  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * channels;
      const shows =
        pixels[index + 3] > MIN_ALPHA &&
        (pixels[index] <= NEAR_WHITE ||
          pixels[index + 1] <= NEAR_WHITE ||
          pixels[index + 2] <= NEAR_WHITE);
      if (shows) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
  }
  if (right < 0) {
    return null;
  }
  const margin = Math.round(
    Math.max(right - left + 1, bottom - top + 1) * MARGIN,
  );
  const x0 = Math.max(0, left - margin);
  const y0 = Math.max(0, top - margin);
  return {
    left: x0,
    top: y0,
    width: Math.min(width - 1, right + margin) - x0 + 1,
    height: Math.min(height - 1, bottom + margin) - y0 + 1,
  };
}

/**
 * Cuts off a logo's transparent or white margins (only those: a logo on a coloured background keeps
 * it) and returns a PNG at most {@link MAX_SIDE} px. sharp's own `trim()` is not used: it compares
 * against the corner pixel and cut whole letters off some of the team's logos.
 */
export async function trimLogo(file: Buffer) {
  const { data, info } = await sharp(file)
    .rotate()
    .resize({
      width: MAX_SIDE,
      height: MAX_SIDE,
      fit: "inside",
      withoutEnlargement: true,
    })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const raw = {
    raw: { width: info.width, height: info.height, channels: info.channels },
  };
  const box = visibleBox(data, info.width, info.height, info.channels);
  const image = sharp(data, raw);
  return (box === null ? image : image.extract(box)).png().toBuffer();
}
