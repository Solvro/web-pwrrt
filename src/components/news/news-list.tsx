"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { FiArrowRight } from "react-icons/fi";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { SwipeCarousel } from "@/components/swipe-carousel";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { NewsCard } from "./news-card";

export interface NewsItem {
  id: string;
  slug?: string;
  title: string;
  shortDescription: string;
  howLong: number;
  heroImage: string;
  tags?: string[];
}

interface NewsListProps {
  allNews: NewsItem[];
  /** Number in the section label ("4 —— AKTUALNOŚCI"), after the landing page's other sections. */
  sectionNumber: number;
}

/**
 * News on the landing page, styled like its other sections: numbered label, the chosen news' title,
 * lead and a crimson button, then a carousel of square tiles.
 */
export function NewsList({ allNews, sectionNumber }: NewsListProps) {
  const [current, setCurrent] = useState(0);
  const t = useTranslations("newsControls");

  if (allNews.length === 0) {
    return null;
  }

  const currentItem = allNews.at(current) ?? allNews[0];
  const slug = currentItem.slug ?? currentItem.id;

  const cards = allNews.map((item, index) => (
    <Link
      key={item.id}
      href={`/news/${item.slug ?? item.id}`}
      className="block h-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
    >
      <NewsCard
        title={item.title}
        shortDescription={item.shortDescription}
        mainImage={item.heroImage}
        isActive={index === current}
      />
    </Link>
  ));

  return (
    <section className={cn(PAGE_GUTTER, "py-12")}>
      <SectionLabel number={sectionNumber}>{t("title")}</SectionLabel>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          {/* two lines kept free, so the page does not jump when a shorter title comes in */}
          <h2 className="font-monument-extended line-clamp-2 min-h-[2.2em] text-2xl leading-[1.1] text-white uppercase sm:text-4xl xl:text-5xl">
            {currentItem.title}
          </h2>
          <p className="text-grey-light line-clamp-2 min-h-[3.25em] max-w-2xl leading-relaxed">
            {currentItem.shortDescription}
          </p>
        </div>
        <Link
          href={`/news/${slug}`}
          className="font-monument-extended bg-crimson flex w-fit items-center gap-3 px-8 py-4 text-sm text-white uppercase transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:col-span-4 lg:justify-self-end"
        >
          {t("buttonText")}
          <FiArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <div className="mt-10 flex w-full">
        <SwipeCarousel
          items={cards}
          onChange={setCurrent}
          moveByClick={false}
          squareControls
          className="mb-0"
          slidesPerView={{
            mobile: "basis-4/5",
            tablet: "md:basis-2/5",
            desktop: "lg:basis-1/4",
          }}
        />
      </div>
    </section>
  );
}
