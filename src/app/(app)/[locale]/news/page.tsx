import { NewsSection } from "@/components/section/NewsSection";
import { staticPageMetadata } from "@/lib/seo";

export const generateMetadata = staticPageMetadata("news", "/news");

export default function NewsPage() {
  // DRAFT (December 2026): the same news section as on the landing page, below the navbar like the other subpages
  return (
    <div className="pt-[100px] md:pt-[80px]">
      <NewsSection sectionNumber={1} />
    </div>
  );
}
