import config from "@payload-config";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { getPayload } from "payload";

import { roundFooterPhoto } from "@/lib/footer-photo";

/** The page sends a cropped photo of about 100 KB. */
const MAX_BYTES = 3_000_000;
const MAX_NAME_LENGTH = 100;

const sha256 = (text: string) => createHash("sha256").update(text).digest();

function failure(error: string, status: number) {
  return Response.json({ error }, { status });
}

/** The code is sent URL-encoded, because headers cannot hold Polish letters. */
function readCode(request: Request) {
  try {
    return decodeURIComponent(request.headers.get("x-team-code") ?? "").trim();
  } catch {
    return "";
  }
}

/**
 * Saves a photo for the e-mail footer generator (public/stopka) and answers with its address.
 * The team code from the admin panel is checked before the file is read.
 */
export async function POST(request: Request) {
  const payload = await getPayload({ config });
  const { photoCode } = await payload.findGlobal({ slug: "footer-generator" });
  const expected = photoCode?.trim() ?? "";
  if (expected === "") {
    return failure("disabled", 503);
  }
  if (!timingSafeEqual(sha256(readCode(request)), sha256(expected))) {
    // Slows down guessing.
    await wait(1000);
    return failure("wrong_code", 403);
  }

  const length = Number(request.headers.get("content-length") ?? Number.NaN);
  if (!(length <= MAX_BYTES)) {
    return failure("too_large", 413);
  }

  let name: FormDataEntryValue | null;
  let photo: FormDataEntryValue | null;
  try {
    const form = await request.formData();
    name = form.get("name");
    photo = form.get("photo");
  } catch {
    return failure("invalid_data", 400);
  }
  if (
    typeof name !== "string" ||
    name.trim() === "" ||
    name.length > MAX_NAME_LENGTH ||
    !(photo instanceof File)
  ) {
    return failure("invalid_data", 400);
  }

  let data: Buffer;
  try {
    data = await roundFooterPhoto(Buffer.from(await photo.arrayBuffer()));
  } catch {
    return failure("not_an_image", 400);
  }

  const { filename } = await payload.create({
    collection: "footerPhotos",
    data: { name: name.trim() },
    file: {
      data,
      mimetype: "image/png",
      // Random, so nobody's photo can be guessed or overwritten.
      name: `${randomUUID()}.png`,
      size: data.length,
    },
  });
  if (!filename) {
    return failure("save_failed", 500);
  }
  return Response.json({ url: `/api/footerPhotos/file/${filename}` });
}
