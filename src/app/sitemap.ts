import type { MetadataRoute } from "next";

import { getAllBolidsFunction } from "@/functions/bolid";
import { getAllNews } from "@/functions/news";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

/** Pages with fixed content: path without the locale prefix → priority. */
const STATIC_PAGES: [path: string, priority: number][] = [
  ["", 1],
  ["/about", 0.7],
  ["/joinus", 0.7],
  ["/partners", 0.6],
  ["/partners/join-us", 0.5],
  ["/news", 0.6],
  ["/contact", 0.6],
];

/** One sitemap entry per language, each pointing to its translations. */
function entriesFor(
  path: string,
  priority: number,
  lastModified?: string,
): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}${path}`]),
  );
  return routing.locales.map((locale) => ({
    url: `${SITE_URL}/${locale}${path}`,
    ...(lastModified === undefined
      ? {}
      : { lastModified: new Date(lastModified) }),
    alternates: { languages },
    priority,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [news, bolids] = await Promise.all([
    getAllNews(routing.defaultLocale),
    getAllBolidsFunction(routing.defaultLocale, { essentialOnly: true }),
  ]);

  return [
    ...STATIC_PAGES.flatMap(([path, priority]) => entriesFor(path, priority)),
    ...bolids.flatMap((bolid) =>
      entriesFor(`/bolid/${bolid.name}`, 0.8, bolid.updatedAt),
    ),
    ...news
      .filter((item) => Boolean(item.slug))
      .flatMap((item) =>
        entriesFor(`/news/${item.slug ?? ""}`, 0.6, item.updatedAt),
      ),
  ];
}
