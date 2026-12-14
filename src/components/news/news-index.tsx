"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { FiArrowRight } from "react-icons/fi";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { CutBlock, newsHref } from "./article/parts";
import type { NewsSummary } from "./news-data";
import { formatNewsDate, formatNewsDateLong } from "./news-data";

/**
 * The /news page: the newest news as a cover across the whole width (title on a black block with a
 * 45-degree corner and a speed stripe, like the article page), the rest as large photos in two columns
 * with the same block.
 */
export function NewsIndex({ news }: { news: NewsSummary[] }) {
  const t = useTranslations("newsControls");
  const locale = useLocale();

  if (news.length === 0) {
    return (
      <section className={cn(PAGE_GUTTER, "pt-[100px] pb-24 md:pt-[80px]")}>
        <SectionLabel number={1}>{t("title")}</SectionLabel>
      </section>
    );
  }
  const [latest, ...rest] = news;

  return (
    <section className="pb-24">
      <Link
        href={newsHref(latest)}
        className="group relative block pt-[100px] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white md:pt-[80px]"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9] lg:aspect-auto lg:h-[min(78vh,840px)]">
          {latest.image === "" ? null : (
            <Image
              src={latest.image}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
          )}
        </div>
        <div className="relative -mt-16 pr-6 sm:-mt-24 md:pr-12 lg:absolute lg:bottom-0 lg:left-0 lg:mt-0 lg:w-[min(66%,1040px)] lg:pr-0">
          <CutBlock cut={96}>
            <div className="flex flex-col gap-6 py-10 pr-12 pl-6 sm:pr-20 md:pl-12 lg:py-14 lg:pr-32 lg:pl-24 2xl:pl-48">
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-monument-extended bg-crimson px-3 py-1.5 text-[11px] tracking-wider text-white uppercase">
                  {t("latest")}
                </span>
                <time
                  dateTime={latest.date}
                  className="font-monument-extended text-grey-light text-xs tracking-wider uppercase"
                >
                  {formatNewsDateLong(latest.date, locale)}
                </time>
              </div>
              <h1 className="font-monument-extended text-2xl leading-[1.1] break-words hyphens-auto text-white uppercase sm:text-4xl xl:text-5xl">
                {latest.title}
              </h1>
              <span className="font-monument-extended flex items-center gap-3 text-xs tracking-wider text-white uppercase">
                {t("read")}
                <FiArrowRight
                  aria-hidden="true"
                  className="text-crimson size-4 transition-transform group-hover:translate-x-1"
                />
              </span>
            </div>
          </CutBlock>
        </div>
      </Link>

      {rest.length > 0 ? (
        <ul
          className={cn(
            PAGE_GUTTER,
            "grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-10 pt-16 md:grid-cols-2 lg:pt-24",
          )}
        >
          {rest.map((item) => (
            <li key={item.id}>
              <Link
                href={newsHref(item)}
                className="group relative flex aspect-[4/3] items-end overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:aspect-[3/2]"
              >
                {item.image === "" ? null : (
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <div className="relative w-[85%] sm:w-[75%]">
                  <CutBlock cut={48}>
                    <div className="flex flex-col gap-3 py-5 pr-14 pl-5 md:py-6 md:pl-6">
                      <time
                        dateTime={item.date}
                        className="font-monument-extended text-grey-light text-[11px] tracking-wider uppercase"
                      >
                        {formatNewsDate(item.date)}
                      </time>
                      <h2 className="font-monument-extended line-clamp-2 text-sm leading-snug text-white uppercase md:text-lg">
                        {item.title}
                      </h2>
                    </div>
                  </CutBlock>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
