import { getUrlFromMedia, isPopulatedMedia } from "@/lib/utils";
import type { Media, News } from "@/payload-types";

/** What the news list and the links between articles need to know about one news. */
export interface NewsSummary {
  id: string;
  slug: string;
  title: string;
  lead: string;
  /** ISO date of publication */
  date: string;
  minutes: number;
  tags: string[];
  image: string;
}

export interface GalleryPhoto {
  src: string;
  alt: string;
}

/**
 * Tags as written in the panel. Some older news keep their tags as a JSON list inside one tag
 * ('["#wspolpraca","#racing"]', sometimes nested twice), so those are unpacked; the "#" is dropped.
 */
export function cleanTags(tags: readonly unknown[] | null | undefined) {
  const found: string[] = [];
  const collect = (value: unknown) => {
    if (Array.isArray(value)) {
      for (const item of value) {
        collect(item);
      }
      return;
    }
    if (typeof value !== "string") {
      return;
    }
    const trimmed = value.trim();
    if (trimmed.startsWith("[")) {
      try {
        collect(JSON.parse(trimmed) as unknown);
        return;
      } catch {
        // not a list after all: keep it as text
      }
    }
    const tag = trimmed.replace(/^#+/, "").trim();
    if (
      tag !== "" &&
      !found.some((item) => item.toLowerCase() === tag.toLowerCase())
    ) {
      found.push(tag);
    }
  };
  collect(tags ?? []);
  return found;
}

export function toNewsSummary(news: News): NewsSummary {
  return {
    id: news.id,
    slug: news.slug ?? news.id,
    title: news.title,
    lead: news.shortDescription,
    date: news.publishedAt,
    minutes: news.howLong,
    tags: cleanTags(news.tags),
    image: getUrlFromMedia(news.heroImage),
  };
}

/** Summaries of all news with an address (newest first, as given). */
export function toNewsSummaries(allNews: News[]) {
  return allNews
    .filter((news) => typeof news.slug === "string")
    .map((news) => toNewsSummary(news));
}

/** "Dodatkowe zdjęcia" of a news, only the ones already loaded with their file. */
export function getGallery(news: News): GalleryPhoto[] {
  return (news.images ?? [])
    .filter((image): image is Media => isPopulatedMedia(image))
    .map((image) => ({
      src: image.url ?? "",
      alt: image.alt ?? "",
    }))
    .filter((image) => image.src !== "");
}

const WARSAW = "Europe/Warsaw";

/** 22.11.2026 */
export function formatNewsDate(date: string) {
  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: WARSAW,
  }).format(new Date(date));
}

/** 22 listopada 2026 / 22 November 2026 */
export function formatNewsDateLong(date: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "pl" ? "pl-PL" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: WARSAW,
  }).format(new Date(date));
}
