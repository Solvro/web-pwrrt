import config from "@payload-config";
import { REST_GET } from "@payloadcms/next/routes";
import { getPayload } from "payload";

import { isTrimmableLogo } from "@/lib/partner-logo";
import { trimLogo } from "@/lib/trim-logo";
import { isPopulatedMedia } from "@/lib/utils";

/** Payload's own file endpoint: reads the upload from S3 or the local disk, with no HTTP request. */
const readUpload = REST_GET(config);

const OBJECT_ID = /^[\da-f]{24}$/;

/**
 * A partner's logo without its empty margins (see `partnerLogoUrl`). Only files used as a partner's
 * logo are served, so the route cannot be used to process every photo on the site. The `version`
 * segment only changes the address when the logo is replaced; the answer never changes, so it is
 * cached for a year (also by Next's image optimizer, which resizes it for the tiles).
 */
export async function GET(
  request: Request,
  { params }: RouteContext<"/api/partner-logos/[id]/[version]">,
) {
  const { id } = await params;
  if (!OBJECT_ID.test(id)) {
    return new Response(null, { status: 404 });
  }

  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "partners",
    where: { logo: { equals: id } },
    depth: 1,
    limit: 1,
    pagination: false,
  });
  const logo = docs.at(0)?.logo;
  if (
    !isPopulatedMedia(logo) ||
    logo.filename == null ||
    !isTrimmableLogo(logo)
  ) {
    return new Response(null, { status: 404 });
  }

  const filename = logo.filename;
  // A fresh request: the caller's headers (Range, If-None-Match) must not shape the original file
  const upload = await readUpload(
    new Request(
      new URL(`/api/media/file/${encodeURIComponent(filename)}`, request.url),
    ),
    { params: Promise.resolve({ slug: ["media", "file", filename] }) },
  );
  if (!upload.ok) {
    return new Response(null, { status: 502 });
  }

  const png = await trimLogo(Buffer.from(await upload.arrayBuffer()));
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
