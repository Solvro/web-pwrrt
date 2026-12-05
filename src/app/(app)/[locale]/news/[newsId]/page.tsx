import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { notFound } from "next/navigation";

import { isEditorLoggedIn } from "@/functions/auth";
import { getAllNews, getNewsBySlug } from "@/functions/news";
import { pageMetadata } from "@/lib/seo";
import { getUrlFromMedia } from "@/lib/utils";
import type { News } from "@/payload-types";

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

const getPreviousNextNews = (
  news: News[],
  currentSlug: string | null | undefined,
) => {
  const index = news.findIndex((item) => item.slug === currentSlug);

  if (index === -1) {
    return {
      prev: null,
      next: null,
    };
  }

  return {
    prev: index > 0 ? news[index - 1] : null,
    next: index < news.length - 1 ? news[index + 1] : null,
  };
};

async function NewsPage(props: { params: Promise<Iparams> }) {
  const { newsId, locale } = await props.params;
  const isEditor = await isEditorLoggedIn();
  const news = await getNewsBySlug(newsId, locale, isEditor);

  if (news === null) {
    notFound();
  }

  const allNews = await getAllNews(locale);
  const { prev, next } = getPreviousNextNews(allNews, news.slug);

  return (
    <NewsPageClient
      news={news}
      prev={prev}
      next={next}
      locale={locale}
      livePreview={isEditor}
    />
  );
}

export default NewsPage;
