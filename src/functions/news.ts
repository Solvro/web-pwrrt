import config from "@payload-config";
import type { Locale } from "next-intl";
import { getPayload } from "payload";
import { cache } from "react";
import "server-only";

import type { News } from "@/payload-types";

/** Published news, newest first. Cached per request. */
export const getAllNews = cache(async (locale: Locale): Promise<News[]> => {
  const payload = await getPayload({ config });
  const news = await payload.find({
    collection: "news",
    locale,
    limit: 1000,
    where: {
      _status: {
        equals: "published",
      },
    },
    sort: "-publishedAt",
  });
  return news.docs;
});

/**
 * Single news by its slug. Cached per request, so metadata and page share one query.
 *
 * @param includeDrafts return the newest draft too (only for logged-in editors,
 *   e.g. in the live preview in the admin panel). Visitors only get published news.
 */
export const getNewsBySlug = cache(
  async (
    slug: string,
    locale: Locale,
    includeDrafts = false,
  ): Promise<News | null> => {
    const payload = await getPayload({ config });
    const news = await payload.find({
      collection: "news",
      locale,
      depth: 2,
      limit: 1,
      draft: includeDrafts,
      where: includeDrafts
        ? { slug: { equals: slug } }
        : {
            and: [
              { slug: { equals: slug } },
              { _status: { equals: "published" } },
            ],
          },
    });
    return news.docs.at(0) ?? null;
  },
);
