import { getLocale } from "next-intl/server";

import { toNewsSummaries } from "@/components/news/news-data";
import { NewsIndex } from "@/components/news/news-index";
import { getAllNews } from "@/functions/news";
import { staticPageMetadata } from "@/lib/seo";

export const generateMetadata = staticPageMetadata("news", "/news");

export default async function NewsPage() {
  const locale = await getLocale();
  const news = toNewsSummaries(await getAllNews(locale));
  return <NewsIndex news={news} />;
}
