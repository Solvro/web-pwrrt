import config from "@payload-config";
import type { Locale } from "next-intl";
import { getPayload } from "payload";
import { cache } from "react";
import "server-only";

import type { Bolid } from "@/payload-types";

const publishedOnly = { _status: { equals: "published" } } as const;

/**
 * Bolid by its name (as used in the URL). Drafts are returned too:
 * a bolid "under construction" is shown on the site as a draft.
 * Cached per request, so metadata and page share one query.
 */
export const getBolidByNameFunction = cache(
  async (name: string, locale: Locale): Promise<Bolid | null> => {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: "bolids",
      locale,
      limit: 1,
      where: { name: { equals: name } },
    });
    return result.docs.at(0) ?? null;
  },
);

/**
 * Newest bolid, or null when there is none. Published only, unless
 * `includeDrafts` is set (then also a car that is still being built).
 */
export async function getFirstBolidFunction(
  locale: Locale,
  { includeDrafts = false }: { includeDrafts?: boolean } = {},
): Promise<Bolid | null> {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "bolids",
    locale,
    limit: 1,
    sort: "-_order",
    ...(includeDrafts ? {} : { where: publishedOnly }),
  });
  return result.docs.at(0) ?? null;
}

interface GetAllBolidsOptions {
  /** Only name, year and updatedAt (e.g. for the sitemap). */
  essentialOnly?: boolean;
  /** Also return bolids that are drafts (e.g. one under construction). */
  includeDrafts?: boolean;
}

/** All bolids, newest first. */
export async function getAllBolidsFunction(
  locale: Locale,
  { essentialOnly = false, includeDrafts = false }: GetAllBolidsOptions = {},
): Promise<Bolid[]> {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "bolids",
    locale,
    sort: "-_order",
    limit: 100,
    ...(includeDrafts ? {} : { where: publishedOnly }),
    select: essentialOnly
      ? { name: true, year: true, updatedAt: true }
      : {
          name: true,
          year: true,
          image: true,
          short_description: true,
          acceleration: true,
          power: true,
          mass: true,
          updatedAt: true,
          _status: true,
        },
  });

  return result.docs as Bolid[];
}
