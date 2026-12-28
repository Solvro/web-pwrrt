"use client";

import GarageImage from "@public/images/garage/1.jpg";
import WhoImage from "@public/images/meet_us.jpg";
import ResultsImage from "@public/images/team/team-page-redesign/carousel/photoCarousel3.jpg";
import AbroadImage from "@public/images/team/team-page-redesign/second-carousel/secCarousel2.jpg";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useTranslations } from "next-intl";
import type { StaticImageData } from "next/image";
import Image from "next/image";
import type { ReactNode } from "react";
import { FiArrowUpRight, FiPlus, FiX } from "react-icons/fi";

import { Dialog, DialogPortal, DialogTrigger } from "@/components/ui/dialog";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** What the "more details" windows of the About page are about. */
export type Topic = "who" | "results" | "garage" | "abroad";

/** The numbers that change from season to season, from the admin panel ("Statystyki Zespołu"). */
export interface AboutNumbers {
  members: number;
  achievements: number;
  place: number;
}

const PHOTOS: Record<Topic, { src: StaticImageData; position?: string }> = {
  who: { src: WhoImage, position: "57% 50%" },
  results: { src: ResultsImage, position: "50% 18%" },
  garage: { src: GarageImage },
  abroad: { src: AbroadImage, position: "62% 50%" },
};

const ROWS = {
  who: ["founded", "status", "members", "work", "learning", "support"],
  results: ["world", "poland", "achievements"],
  garage: ["address", "garages", "areas", "together"],
  abroad: ["autonomous", "earlier"],
} as const satisfies Record<Topic, readonly string[]>;

const WINS = [
  { key: "easter2026", year: 2026 },
  { key: "easter2025", year: 2025 },
  { key: "poland2023", year: 2023 },
  { key: "italy2017", year: 2017 },
] as const;

const SEASON = ["hungary", "czechia", "germany", "croatia"] as const;

const MAP_URL =
  "https://www.google.com/maps/place/Sopocka+16,+50-344+Wroc%C5%82aw/data=!4m2!3m1!1s0x470fe82d5f41f4fd:0xa5be6508736bb57b?sa=X&ved=1t:242&ictx=1";

const LINK_STYLE =
  "flex items-center gap-2 text-base text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

/** One line of a list: what it is on the left, the fact (and a note under it) on the right. */
function Row({
  label,
  note,
  strong = false,
  children,
}: {
  label: ReactNode;
  note?: string;
  strong?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 border-b border-white/10 py-3 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-x-6">
      <dt className="text-sm leading-6 text-white/60">{label}</dt>
      <dd className={cn("text-base text-white", strong && "font-semibold")}>
        {children}
        {note === undefined ? null : (
          <span className="mt-0.5 block text-sm leading-relaxed font-normal text-white/60">
            {note}
          </span>
        )}
      </dd>
    </div>
  );
}

function Details({ topic, numbers }: { topic: Topic; numbers: AboutNumbers }) {
  const t = useTranslations("aboutTop");
  return (
    <>
      <dl className="border-t border-white/10">
        {topic === "results"
          ? WINS.map((win) => (
              <Row
                key={win.key}
                strong
                label={
                  <span className="font-monument-extended text-base text-white">
                    {win.year}
                  </span>
                }
                note={t(`wins.${win.key}.note`)}
              >
                {t(`wins.${win.key}.event`)}
              </Row>
            ))
          : null}
        {topic === "abroad"
          ? SEASON.map((event) => (
              <Row
                key={event}
                strong
                label={t(`season.${event}.country`)}
                note={t(`season.${event}.event`)}
              >
                {t(`season.${event}.result`)}
              </Row>
            ))
          : null}
        {ROWS[topic].map((row) => (
          <Row key={row} label={t(`rows.${row}.label`)}>
            {t(`rows.${row}.value`, { ...numbers })}
          </Row>
        ))}
      </dl>
      {topic === "garage" ? (
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <a
            href={MAP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK_STYLE}
          >
            {t("map")}
            <FiArrowUpRight aria-hidden="true" className="size-4" />
          </a>
          <Link href="/contact" className={LINK_STYLE}>
            {t("contact")}
          </Link>
        </div>
      ) : null}
      {topic === "results" ? (
        <figure className="border-crimson border-l-2 pl-4">
          <figcaption className="text-sm leading-relaxed text-white/60">
            {t("quoteIntro")}
          </figcaption>
          <blockquote className="mt-1 text-base leading-relaxed text-white">
            {t("quote")}
          </blockquote>
        </figure>
      ) : null}
    </>
  );
}

/**
 * The crimson "+" with its label, and the window it opens: a photo with the 45-degree corner on the left,
 * the facts on the right. On phones the window takes the whole screen and the photo stands above the facts.
 * It runs in behind a crimson 45-degree edge (.about-dialog in globals.css).
 */
export function TopicDialog({
  topic,
  numbers,
  label,
  className,
}: {
  topic: Topic;
  numbers: AboutNumbers;
  label: string;
  className?: string;
}) {
  const t = useTranslations("aboutTop");
  const photo = PHOTOS[topic];
  const title = t(`topics.${topic}.title`);

  return (
    <Dialog>
      <DialogTrigger
        className={cn(
          "group flex cursor-pointer items-center gap-4 self-start text-left text-base text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
          className,
        )}
      >
        <span className="bg-crimson flex size-11 shrink-0 items-center justify-center transition-colors group-hover:bg-white group-hover:text-black">
          <FiPlus
            aria-hidden="true"
            className="size-5 transition-transform duration-300 group-hover:rotate-90 motion-reduce:transition-none"
          />
        </span>
        {label}
        <span className="sr-only">: {title}</span>
      </DialogTrigger>

      <DialogPortal>
        <DialogPrimitive.Overlay className="about-dialog-scrim fixed inset-0 z-[85] bg-black/81" />
        <DialogPrimitive.Content className="about-dialog bg-background fixed inset-0 z-[85] flex flex-col text-white outline-none lg:m-auto lg:grid lg:h-fit lg:w-[min(72rem,calc(100vw-6rem))] lg:grid-cols-[5fr_7fr]">
          <div className="relative hidden lg:block">
            <div
              aria-hidden="true"
              className="bg-crimson absolute inset-0 [clip-path:polygon(calc(100%_-_56px)_0,calc(100%_-_36px)_0,100%_36px,100%_56px)]"
            />
            <div className="absolute inset-0 [clip-path:polygon(0_0,calc(100%_-_72px)_0,100%_72px,100%_100%,0_100%)]">
              <Image
                src={photo.src}
                alt={t(`topics.${topic}.alt`)}
                fill
                placeholder="blur"
                sizes="30rem"
                className="object-cover"
                style={{ objectPosition: photo.position }}
              />
            </div>
          </div>

          <div className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-6 pb-10 lg:max-h-[min(58rem,calc(100svh-4rem))] lg:px-10 lg:pb-12">
            <div className="bg-background sticky top-0 z-10 -mx-6 flex items-center justify-between gap-6 py-4 pr-4 pl-6 lg:-mx-10 lg:py-6 lg:pr-6 lg:pl-10">
              <DialogPrimitive.Title className="font-monument-extended text-xl font-normal uppercase md:text-2xl">
                {title}
              </DialogPrimitive.Title>
              <DialogPrimitive.Close
                aria-label={t("close")}
                className="bg-crimson flex size-11 shrink-0 cursor-pointer items-center justify-center transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <FiX aria-hidden="true" className="size-5" />
              </DialogPrimitive.Close>
            </div>
            <div className="relative -mx-6 -mt-6 aspect-[3/2] max-h-[45svh] shrink-0 sm:aspect-[2/1] lg:hidden">
              <Image
                src={photo.src}
                alt={t(`topics.${topic}.alt`)}
                fill
                placeholder="blur"
                sizes="100vw"
                className="object-cover"
                style={{ objectPosition: photo.position }}
              />
            </div>
            <DialogPrimitive.Description className="text-lg leading-relaxed text-white">
              {t(`topics.${topic}.lead`)}
            </DialogPrimitive.Description>
            <Details topic={topic} numbers={numbers} />
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
