"use client";

import { useLivePreview } from "@payloadcms/live-preview-react";

import { ArticleView } from "@/components/news/article/article-view";
import type { NewsSummary } from "@/components/news/news-data";
import { getGallery, toNewsSummary } from "@/components/news/news-data";
import type { News } from "@/payload-types";

interface NewsPageClientProps {
  news: News;
  newer: NewsSummary | null;
  older: NewsSummary | null;
  /** Follow unsaved changes from the admin panel (only for logged-in editors). */
  livePreview: boolean;
}

export function NewsPageClient({ livePreview, ...props }: NewsPageClientProps) {
  return livePreview ? (
    <LiveNewsArticle {...props} />
  ) : (
    <NewsArticle {...props} data={props.news} />
  );
}

type NewsArticleProps = Omit<NewsPageClientProps, "livePreview">;

function LiveNewsArticle(props: NewsArticleProps) {
  const { data } = useLivePreview<News>({
    serverURL: process.env.NEXT_PUBLIC_SERVER_URL ?? "",
    depth: 2,
    initialData: props.news,
  });
  return <NewsArticle {...props} data={data} />;
}

function NewsArticle({
  data,
  newer,
  older,
}: NewsArticleProps & { data: News }) {
  return (
    <ArticleView
      data={data}
      summary={toNewsSummary(data)}
      newer={newer}
      older={older}
      gallery={getGallery(data)}
    />
  );
}
