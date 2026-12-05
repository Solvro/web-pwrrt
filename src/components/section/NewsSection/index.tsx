import { NewsShowcase } from "@/components/news/news-showcase";

/** News on the landing page: a numbered section like the ones above it (no background of its own). */
export function NewsSection({ sectionNumber }: { sectionNumber: number }) {
  return <NewsShowcase sectionNumber={sectionNumber} />;
}
