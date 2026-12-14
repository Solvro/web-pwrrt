"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import type { ReactNode } from "react";
import { FiArrowLeft } from "react-icons/fi";

import { RichText } from "@/components/payload/rich-text";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { News } from "@/payload-types";

import type { NewsSummary } from "../news-data";

/** 72 -> "72px", for clip-path polygons */
function toPx(value: number) {
  return `${String(Math.round(value))}px`;
}

/** Shape of a box with its top-right corner cut at 45 degrees. */
function cutCorner(cut: number) {
  return `polygon(0 0, calc(100% - ${toPx(cut)}) 0, 100% ${toPx(cut)}, 100% 100%, 0 100%)`;
}

/**
 * Black block with its top-right corner cut at 45 degrees and a crimson speed stripe running along the
 * cut, like the title blocks on the cover slide of the team's deck.
 */
export function CutBlock({
  cut,
  children,
}: {
  cut: number;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="bg-crimson absolute inset-0"
        style={{
          clipPath: `polygon(calc(100% - ${toPx(cut * 0.72)}) 0, calc(100% - ${toPx(cut * 0.42)}) 0, 100% ${toPx(cut * 0.42)}, 100% ${toPx(cut * 0.72)})`,
        }}
      />
      <div className="relative bg-black" style={{ clipPath: cutCorner(cut) }}>
        {children}
      </div>
    </div>
  );
}

/** A photo with its top-right corner cut at 45 degrees (the design system's PhotoCut). */
export function CutPhoto({
  src,
  alt,
  cut,
  className,
  sizes,
}: {
  src: string;
  alt: string;
  cut: number;
  /** size of the box (the photo fills it), e.g. "aspect-[3/2]" */
  className?: string;
  sizes: string;
}) {
  return (
    <div
      className={cn("relative", className)}
      style={{ clipPath: cutCorner(cut) }}
    >
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}

export function TagList({
  tags,
  className,
}: {
  tags: string[];
  className?: string;
}) {
  if (tags.length === 0) {
    return null;
  }
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {tags.map((tag) => (
        <li
          key={tag}
          className="font-monument-extended text-grey-light border border-[#3a2a2b] px-3 py-1.5 text-[11px] tracking-wider uppercase"
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}

/**
 * Text of the news from the editor. Links white with a crimson underline (crimson text is too dark
 * for body copy), photos from the editor across the column. Justified paragraphs leave wide gaps in a
 * narrow column, so on phones they are left-aligned.
 */
export function ArticleBody({
  data,
  className,
}: {
  data: News;
  className?: string;
}) {
  return (
    <RichText
      data={data.content}
      className={cn(
        "text-base leading-relaxed text-white/90 md:text-[17px] md:leading-[1.8]",
        "[&_a]:decoration-crimson [&_a]:text-white! [&_a]:decoration-2 [&_a]:underline-offset-4",
        "[&_img]:my-8 [&_img]:h-auto [&_img]:w-full",
        "[&_li]:py-1 [&_ul]:my-2",
        "max-md:[&_[style*=justify]]:text-left!",
        className,
      )}
    />
  );
}

/** "← WSZYSTKIE AKTUALNOŚCI" */
export function BackLink({ className }: { className?: string }) {
  const t = useTranslations("newsControls");
  return (
    <Link
      href="/news"
      className={cn(
        "font-monument-extended text-grey-light flex w-fit items-center gap-3 text-xs tracking-wider uppercase transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
        className,
      )}
    >
      <FiArrowLeft aria-hidden="true" className="size-4" />
      {t("allNews")}
    </Link>
  );
}

export function newsHref(summary: NewsSummary) {
  return `/news/${summary.slug}`;
}
