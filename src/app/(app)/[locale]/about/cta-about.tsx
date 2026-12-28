"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiArrowRight } from "react-icons/fi";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import JoinPhoto from "./cta-join.jpg";
import PartnerPhoto from "./cta-partner.jpg";

/** Where the recruitment stands, from the admin panel ("Rekrutacja"). */
export type RecruitmentStatus =
  { kind: "open" } | { kind: "from"; date: string } | { kind: "soon" };

const WAYS = ["join", "partner"] as const;
type Way = (typeof WAYS)[number];

const LINKS = {
  join: "/joinus",
  partner: "/partners",
} as const satisfies Record<Way, string>;

/**
 * The photos and, as --edge, where the top of the 45-degree edge stands. "Join" is the shorter word, so its
 * photo starts right behind the text (measured in both languages); past 1920 px it stops growing, because
 * a wider strip would cut the car.
 */
const PHOTOS = {
  join: {
    src: JoinPhoto,
    edge: "[--edge:calc(78%_+_10rem)] lg:[--edge:max(57rem,61%_+_10rem)] 2xl:[--edge:max(70rem,100%_-_50rem)]",
    // taller than the band (20rem) and cut at its bottom edge, so that the front wheel ends 40px below it
    frame: "h-[35.8rem]",
    position: "object-[48%_0%] xl:object-[58%_0%]",
    sizes: "1340px",
  },
  partner: {
    src: PartnerPhoto,
    edge: "[--edge:calc(78%_+_10rem)] xl:[--edge:calc(72%_+_10rem)]",
    frame: "h-full",
    position: "object-left-top",
    sizes: "42vw",
  },
} as const;

/**
 * Two ways in as two huge words. One is always lit: a crimson band with a 45-degree front runs in behind
 * it and its photo shows at the end; the other waits as an outline. The pointer (or, on phones, scrolling)
 * moves the light. Under each word a live line: the state of the recruitment, and what a partner gets.
 * The last thing on the page: the footer's top line closes it.
 */
export function CtaAbout({ recruitment }: { recruitment: RecruitmentStatus }) {
  const t = useTranslations("aboutCta");
  const status: Record<Way, string> = {
    join:
      recruitment.kind === "open"
        ? t("join.statusOpen")
        : recruitment.kind === "from"
          ? t("join.statusFrom", { date: recruitment.date })
          : t("join.statusSoon"),
    partner: t("partner.status"),
  };
  const [lit, setLit] = useState<Way>("join");
  const rows = useRef<(HTMLElement | null)[]>([]);

  // phones: the row nearest the middle of the screen lights up
  useEffect(() => {
    if (globalThis.matchMedia("(hover: hover)").matches) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setLit(WAYS[rows.current.indexOf(entry.target as HTMLElement)]);
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const row of rows.current) {
      if (row !== null) {
        observer.observe(row);
      }
    }
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <section id="joinus">
      <div className={PAGE_GUTTER}>
        <SectionLabel number={5}>{t("label")}</SectionLabel>
      </div>
      {WAYS.map((way, index) => {
        const on = way === lit;
        return (
          <Link
            key={way}
            href={LINKS[way]}
            ref={(element: HTMLAnchorElement | null) => {
              rows.current[index] = element;
            }}
            onPointerEnter={() => {
              setLit(way);
            }}
            onFocus={() => {
              setLit(way);
            }}
            className={cn(
              "group relative block overflow-hidden border-t border-white/15 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white",
              PHOTOS[way].edge,
            )}
          >
            <span
              aria-hidden="true"
              className="bg-crimson absolute inset-y-0 left-0 transition-[width] duration-700 ease-in-out [--band:100%] [clip-path:polygon(0_0,100%_0,100%_calc(100%_-_3rem),calc(100%_-_3rem)_100%,0_100%)] motion-reduce:transition-none md:[--band:var(--edge)] md:[clip-path:polygon(0_0,100%_0,calc(100%_-_20rem)_100%,0_100%)]"
              style={{ width: on ? "var(--band)" : "0%" }}
            />
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-y-0 right-0 left-[calc(var(--edge)_-_20rem_-_1px)] hidden transition-opacity duration-500 [clip-path:polygon(20rem_0,100%_0,100%_100%,0_100%)] lg:block",
                on ? "opacity-100 delay-300" : "opacity-0",
              )}
            >
              <span
                className={cn("absolute inset-x-0 top-0", PHOTOS[way].frame)}
              >
                <Image
                  src={PHOTOS[way].src}
                  alt=""
                  fill
                  placeholder="blur"
                  sizes={PHOTOS[way].sizes}
                  className={cn("object-cover", PHOTOS[way].position)}
                />
              </span>
            </span>
            <span
              className={cn(
                PAGE_GUTTER,
                "relative flex flex-col justify-center gap-5 py-10 md:h-80 md:py-0",
              )}
            >
              <span
                className={cn(
                  "font-monument-extended text-[12.2vw] leading-none uppercase transition-colors duration-500 md:text-[9vw] 2xl:text-[8rem]",
                  // the stroke lies under the letters, so only the outside line of Ł and Ą shows
                  on
                    ? "text-white"
                    : "text-black [-webkit-text-stroke:2px_#8c8c8c] [paint-order:stroke_fill] md:[-webkit-text-stroke:3px_#8c8c8c]",
                )}
              >
                {t(`${way}.word`)}
              </span>
              <span className="flex max-w-xl items-start gap-5 xl:max-w-3xl">
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center transition-colors",
                    on ? "bg-white text-black" : "bg-crimson text-white",
                  )}
                >
                  <FiArrowRight aria-hidden="true" className="size-4" />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="text-base leading-relaxed text-white md:text-lg">
                    {t(`${way}.text`)}
                  </span>
                  <span className="text-sm leading-relaxed text-white/80">
                    {status[way]}
                  </span>
                </span>
              </span>
            </span>
          </Link>
        );
      })}
    </section>
  );
}
