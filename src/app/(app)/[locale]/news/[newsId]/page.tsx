import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { notFound } from "next/navigation";

import { toNewsSummaries } from "@/components/news/news-data";
import { isEditorLoggedIn } from "@/functions/auth";
import { getAllNews, getNewsBySlug } from "@/functions/news";
import { pageMetadata } from "@/lib/seo";
import { getUrlFromMedia } from "@/lib/utils";

import { NewsPageClient } from "./page.client";

interface Iparams {
  newsId: string;
  locale: Locale;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Iparams>;
}): Promise<Metadata> {
  const { newsId, locale } = await params;
  const news = await getNewsBySlug(newsId, locale, await isEditorLoggedIn());
  if (news === null) {
    return {};
  }
  return {
    ...pageMetadata({
      locale,
      path: `/news/${newsId}`,
      title: news.title,
      description: news.shortDescription,
      image: getUrlFromMedia(news.heroImage),
      type: "article",
    }),
  };
}

async function NewsPage(props: { params: Promise<Iparams> }) {
  const { newsId, locale } = await props.params;
  const isEditor = await isEditorLoggedIn();
  const news = await getNewsBySlug(newsId, locale, isEditor);

  if (news === null) {
    notFound();
  }

  // newest first; a draft (only for editors) is not on the list yet, so it gets no neighbours
  const summaries = toNewsSummaries(await getAllNews(locale));
  const index = summaries.findIndex((item) => item.slug === news.slug);

  return (
    <NewsPageClient
      news={news}
      newer={index > 0 ? summaries[index - 1] : null}
      older={
        index !== -1 && index < summaries.length - 1
          ? summaries[index + 1]
          : null
      }
      livePreview={isEditor}
    />
  );
}

export default NewsPage;
