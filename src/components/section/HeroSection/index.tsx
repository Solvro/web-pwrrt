"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

import { AccentLine } from "@/components/accent-line";
import { CarPanel } from "@/components/draft/car-panel";
import type { HeroLayout } from "@/components/draft/draft-variant";
import { useDraftVariant } from "@/components/draft/draft-variant";
import { cn } from "@/lib/utils";

import { HeroCarVideo } from "./hero-car-video";

// The live drawing (three.js and 12 MB of lines): only on the local site, to tune and record the car. The
// model is not in the repo (it would let anyone download the car), see public/mesh in .gitignore.
const MeshCar =
  process.env.NODE_ENV === "development"
    ? dynamic(
        async () => import("./mesh-car").then((module) => module.MeshCar),
        { ssr: false },
      )
    : null;

/** `?bolid=3d` on the local site: the live drawing instead of the recording. */
const wantsLiveCar = () =>
  new URLSearchParams(globalThis.location.search).get("bolid") === "3d";
const onHistory = (callback: () => void) => {
  globalThis.addEventListener("popstate", callback);
  return () => {
    globalThis.removeEventListener("popstate", callback);
  };
};

const rise = {
  hidden: { y: 24, opacity: 0 },
  visible: (delay: number) => ({
    y: 0,
    opacity: 1,
    transition: { duration: 0.7, delay },
  }),
};

const TITLE_SIZE: Record<HeroLayout, string> = {
  prawo: "text-4xl md:text-6xl xl:text-7xl max-w-[11ch]",
  // 111px: the two lines measure 190px from the top of the capitals to the last baseline
  srodek: "text-4xl md:text-7xl xl:text-[111px] text-center",
  bok: "text-4xl md:text-6xl xl:text-7xl",
  blisko: "text-4xl md:text-6xl xl:text-7xl max-w-[11ch]",
};

const DESCRIPTION_WIDTH: Record<HeroLayout, string> = {
  prawo: "mt-8 max-w-md",
  // not in the hero: below the car, after the first screen
  // relative: painted over the car's canvas, which may reach down here (the rings)
  srodek: "relative mx-auto max-w-2xl px-6 pt-16 pb-4 text-center md:text-lg",
  bok: "mt-6 max-w-md lg:mt-0 lg:pb-2",
  blisko: "mt-6 max-w-md",
};

// the subtitle's lines in the centred layout: 40px on phones, full length from md
const CENTRED_LINE = "[&>div]:w-10 md:[&>div]:w-25";

/** Where the copy sits in the hero (on phones always at the top, the car below it). */
const COPY_PLACEMENT: Record<HeroLayout, string> = {
  prawo: "lg:justify-center lg:pt-20",
  srodek: "lg:pt-[83px]",
  bok: "lg:pt-36",
  blisko: "lg:justify-end lg:pb-20",
};

/**
 * DRAFT of the new hero (December 2026): the car drawn as lines, same copy as before. On the site it is a
 * recording of the drawing (hero-car-video.tsx), made for the "srodek" layout. Four arrangements to compare
 * (the switcher in the bottom-left corner, only on the local site; the other three show the live drawing).
 */
export function HeroSection() {
  const t = useTranslations("heroSection");
  const { layout } = useDraftVariant();
  const liveRequested = useSyncExternalStore(
    onHistory,
    wantsLiveCar,
    () => false,
  );
  const live = liveRequested || layout !== "srodek";

  const subtitle = (
    <motion.div
      initial="hidden"
      animate="visible"
      custom={0.2}
      variants={rise}
      className={cn(
        "font-monument-extended text-grey-light flex items-center gap-6 text-xs uppercase md:text-sm",
        // centred between two lines, shorter on phones so the text keeps its room
        layout === "srodek" && "justify-center gap-4 text-center md:gap-6",
      )}
    >
      <span className={cn("text-crimson", layout === "srodek" && CENTRED_LINE)}>
        <AccentLine />
      </span>
      <p>{t("subtitle")}</p>
      {layout === "srodek" ? (
        <span className={cn("text-crimson", CENTRED_LINE)}>
          <AccentLine />
        </span>
      ) : null}
    </motion.div>
  );
  const title = (
    <motion.h1
      initial="hidden"
      animate="visible"
      custom={0.35}
      variants={rise}
      className={cn(
        "font-monument-extended leading-[0.95] text-white uppercase",
        TITLE_SIZE[layout],
      )}
    >
      {t("title")}
    </motion.h1>
  );
  const below = layout === "srodek";
  const description = (
    <motion.p
      initial="hidden"
      // below the hero it rises when scrolled into view, in the hero right after the title
      animate={below ? undefined : "visible"}
      whileInView={below ? "visible" : undefined}
      viewport={{ once: true, amount: 0.6 }}
      custom={below ? 0 : 0.5}
      variants={rise}
      className={cn(
        "font-monument-extended-light text-grey-light text-sm leading-relaxed md:text-base",
        DESCRIPTION_WIDTH[layout],
      )}
    >
      {t("description")}
    </motion.p>
  );

  return (
    <>
      <section className="relative h-svh min-h-[640px]">
        {MeshCar !== null && live ? (
          <MeshCar layout={layout} className="absolute inset-0" />
        ) : (
          <HeroCarVideo className="absolute inset-0" />
        )}
        <div
          className={cn(
            "pointer-events-none relative z-10 flex h-full flex-col px-6 pt-28 pb-10 md:px-10 xl:px-20",
            COPY_PLACEMENT[layout],
          )}
        >
          {layout === "bok" ? (
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
              <div className="flex flex-col gap-5">
                {subtitle}
                {title}
              </div>
              {description}
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-5">
                {subtitle}
                {title}
              </div>
              {below ? null : description}
            </>
          )}
        </div>
      </section>
      {below ? description : null}
      {process.env.NODE_ENV === "development" && live ? (
        <CarPanel layout={layout} />
      ) : null}
    </>
  );
}
