"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import type { ReactNode } from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { News } from "@/payload-types";

import type { GalleryPhoto, NewsSummary } from "../news-data";
import { formatNewsDate, formatNewsDateLong } from "../news-data";
import {
  ArticleBody,
  BackLink,
  CutBlock,
  CutPhoto,
  TagList,
  newsHref,
} from "./parts";

export interface ArticleViewProps {
  data: News;
  summary: NewsSummary;
  /** the next news towards the newest one */
  newer: NewsSummary | null;
  /** the next news towards the oldest one */
  older: NewsSummary | null;
  /** "Dodatkowe zdjęcia" of the news */
  gallery: GalleryPhoto[];
}

/**
 * A news article like the cover slide of the team's deck: the photo across the whole width, the title on a
 * black block with a 45-degree corner and a crimson speed stripe. Below, the date, reading time and tags in a
 * column that stays in view while the text scrolls, the extra photos in a strip and the newer and older news
 * as two bands.
 */
export function ArticleView({
  data,
  summary,
  newer,
  older,
  gallery,
}: ArticleViewProps) {
  const t = useTranslations("newsControls");
  const locale = useLocale();

  return (
    <article className="pb-24">
      <header className="relative pt-[100px] md:pt-[80px]">
        <div className="relative aspect-[4/3] w-full sm:aspect-[16/9] lg:aspect-auto lg:h-[min(80vh,860px)]">
          {summary.image === "" ? null : (
            <Image
              src={summary.image}
              alt={data.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          )}
        </div>
        <div className="relative -mt-16 pr-6 sm:-mt-24 md:pr-12 lg:absolute lg:bottom-0 lg:left-0 lg:mt-0 lg:w-[min(66%,1040px)] lg:pr-0">
          <CutBlock cut={96}>
            <div
              className={cn(
                "flex flex-col gap-6 py-10 pr-12 sm:pr-20 lg:py-14 lg:pr-32",
                "pl-6 md:pl-12 lg:pl-24 2xl:pl-48",
              )}
            >
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-monument-extended bg-crimson px-3 py-1.5 text-[11px] tracking-wider text-white uppercase">
                  {t("title")}
                </span>
                <time
                  dateTime={summary.date}
                  className="font-monument-extended text-grey-light text-xs tracking-wider uppercase"
                >
                  {formatNewsDateLong(summary.date, locale)}
                </time>
              </div>
              <h1 className="font-monument-extended text-2xl leading-[1.1] break-words hyphens-auto text-white uppercase sm:text-4xl xl:text-5xl">
                {data.title}
              </h1>
            </div>
          </CutBlock>
        </div>
      </header>

      <div
        className={cn(
          PAGE_GUTTER,
          "grid grid-cols-[minmax(0,1fr)] gap-12 pt-12 lg:grid-cols-12 lg:gap-x-12 lg:pt-20",
        )}
      >
        <aside className="lg:sticky lg:top-28 lg:col-span-3 lg:self-start">
          <dl className="grid grid-cols-2 border-t border-white/20 lg:grid-cols-1">
            <Fact label={t("date")}>
              <time dateTime={summary.date}>
                {formatNewsDate(summary.date)}
              </time>
            </Fact>
            {summary.minutes > 0 ? (
              <Fact label={t("readingTime")}>
                {t("minutes", { count: summary.minutes })}
              </Fact>
            ) : null}
          </dl>
          {/* the tags speak for themselves, so no label over them */}
          <TagList
            tags={summary.tags}
            className="border-b border-white/20 py-4"
          />
          <BackLink className="mt-8 hidden lg:flex" />
        </aside>
        <div className="max-w-[72ch] lg:col-span-8 lg:col-start-5">
          <p className="text-xl leading-snug font-medium text-white md:text-2xl">
            {data.shortDescription}
          </p>
          <div aria-hidden="true" className="bg-crimson mt-8 h-1.5 w-24" />
          <ArticleBody data={data} className="mt-8" />
          <BackLink className="mt-12 lg:hidden" />
        </div>
      </div>

      {gallery.length > 0 ? (
        <section className="mt-20">
          <div className={PAGE_GUTTER}>
            <SectionLabel number={1}>{t("photos")}</SectionLabel>
          </div>
          <div className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 md:px-12 lg:px-24 2xl:px-48">
            {gallery.map((photo) => (
              <CutPhoto
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                cut={48}
                className="aspect-[3/2] h-[240px] shrink-0 snap-start md:h-[420px]"
                sizes="(min-width: 768px) 630px, 360px"
              />
            ))}
          </div>
        </section>
      ) : null}

      {newer === null && older === null ? null : (
        <nav className="mt-24 grid grid-cols-[minmax(0,1fr)] md:grid-cols-2">
          {newer === null ? null : (
            <NeighbourBand
              news={newer}
              label={t("newer")}
              direction="newer"
              wide={older === null}
            />
          )}
          {older === null ? null : (
            <NeighbourBand
              news={older}
              label={t("older")}
              direction="older"
              wide={newer === null}
            />
          )}
        </nav>
      )}
    </article>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-b border-white/20 py-4 pr-4">
      <dt className="font-monument-extended text-[11px] tracking-wider text-white/50 uppercase">
        {label}
      </dt>
      <dd className="font-monument-extended mt-2 text-sm text-white uppercase">
        {children}
      </dd>
    </div>
  );
}

/** Half-width band: the news' photo under a scrim, the title on it, a crimson line growing on hover. */
function NeighbourBand({
  news,
  label,
  direction,
  wide,
}: {
  news: NewsSummary;
  label: string;
  direction: "newer" | "older";
  wide: boolean;
}) {
  return (
    <Link
      href={newsHref(news)}
      className={cn(
        "group relative flex h-[280px] overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white md:h-[380px]",
        wide && "md:col-span-2",
      )}
    >
      {news.image === "" ? null : (
        <Image
          src={news.image}
          alt=""
          fill
          sizes={wide ? "100vw" : "50vw"}
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-black/[0.81]" />
      <div
        className={cn(
          "relative flex w-full flex-col justify-end gap-4 p-8 md:p-12",
          direction === "older" && "items-end text-right",
        )}
      >
        <span className="font-monument-extended text-grey-light flex items-center gap-2 text-[11px] tracking-wider uppercase">
          {direction === "newer" ? (
            <FiArrowLeft aria-hidden="true" className="size-3.5" />
          ) : null}
          {label}
          {direction === "older" ? (
            <FiArrowRight aria-hidden="true" className="size-3.5" />
          ) : null}
        </span>
        <span className="font-monument-extended line-clamp-3 max-w-xl text-xl leading-tight text-white uppercase md:text-3xl">
          {news.title}
        </span>
      </div>
      <div
        aria-hidden="true"
        className={cn(
          "bg-crimson absolute bottom-0 h-1.5 w-0 transition-[width] duration-500 group-hover:w-full motion-reduce:transition-none",
          direction === "older" ? "right-0" : "left-0",
        )}
      />
    </Link>
  );
}
