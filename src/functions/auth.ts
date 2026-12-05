import config from "@payload-config";
import { headers } from "next/headers";
import { getPayload } from "payload";
import { cache } from "react";
import "server-only";

/**
 * True when the visitor is logged in to the admin panel (same browser).
 * Used to show unpublished drafts, e.g. in the live preview of a news.
 */
export const isEditorLoggedIn = cache(async (): Promise<boolean> => {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  return user !== null;
});
