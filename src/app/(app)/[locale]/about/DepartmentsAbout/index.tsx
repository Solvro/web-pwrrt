"use client";

import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { DIVISIONS } from "@/lib/divisions";
import { cn } from "@/lib/utils";

import { DivisionSceneVideo } from "./division-scene-video";

// The live drawing (three.js and the car's 12 MB of lines): only on the local site with `?piony=3d`, to tune
// and record the scene. The model is not in the repo (public/mesh in .gitignore); the site plays the clips.
const DivisionScene3D =
  process.env.NODE_ENV === "development"
    ? dynamic(
        async () =>
          import("./division-scene-3d").then(
            (module) => module.DivisionScene3D,
          ),
        { ssr: false },
      )
    : null;

/** `?piony=3d` on the local site: the live drawing instead of the recordings. */
const wantsLiveScene = () =>
  new URLSearchParams(globalThis.location.search).get("piony") === "3d";
const onHistory = (callback: () => void) => {
  globalThis.addEventListener("popstate", callback);
  return () => {
    globalThis.removeEventListener("popstate", callback);
  };
};

/** Each subproject's number, counted on through the divisions (1 to 16). */
const FIRST_NUMBER = DIVISIONS.map((_, index) =>
  DIVISIONS.slice(0, index).reduce(
    (sum, division) => sum + division.subprojects.length,
    1,
  ),
);

/**
 * The team structure: the three divisions with their subprojects on the left, and on the right (desktop) the
 * car drawn as lines, standing still while the text scrolls past. Reaching the next division moves the
 * camera to that division's scene (scene-stations.ts): the race track, the lidar's cones, the stage.
 */
export function DepartmentsAbout() {
  const t = useTranslations("departmentsAbout");
  const tDivisions = useTranslations("divisions");
  const tNav = useTranslations("navAbout");
  const [active, setActive] = useState(0);
  const live = useSyncExternalStore(onHistory, wantsLiveScene, () => false);
  const blocks = useRef<(HTMLLIElement | null)[]>([]);

  // the division crossing the middle of the screen is the one being read
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(blocks.current.indexOf(entry.target as HTMLLIElement));
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const block of blocks.current) {
      if (block !== null) {
        observer.observe(block);
      }
    }
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    // pitch black, so the scene's lines stand out (no site background behind them)
    <section
      id="department-section"
      className={cn(PAGE_GUTTER, "bg-black pb-8 md:pb-24")}
    >
      <SectionLabel number={3}>{tNav("departments")}</SectionLabel>
      <h2 className="font-monument-extended text-2xl text-white uppercase sm:text-4xl">
        {t("title")}
      </h2>

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-12 lg:gap-x-12">
        <ol className="lg:col-span-5">
          {DIVISIONS.map((division, index) => (
            <li
              key={division.key}
              id={division.key}
              ref={(element) => {
                blocks.current[index] = element;
              }}
              className="flex flex-col gap-6 border-b border-white/10 py-8 last:border-b-0 md:py-12 lg:min-h-[85svh] lg:justify-center lg:py-20"
            >
              <div className="flex items-start gap-4">
                <span className="font-monument-extended bg-crimson px-2.5 py-1 text-sm text-white">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="font-monument-extended text-xl text-white uppercase md:text-2xl">
                  {tDivisions(`${division.key}.name`)}
                </h3>
              </div>
              <p className="text-base leading-relaxed text-white md:text-lg">
                {tDivisions(`${division.key}.description`)}
              </p>
              <p className="text-xs tracking-widest text-white/50 uppercase">
                {t("sectionSubtitle").replace(/:$/, "")} ·{" "}
                {division.subprojects.length}
              </p>
              <ul className="border-t border-white/10">
                {division.subprojects.map((subproject, number) => (
                  <li
                    key={subproject.key}
                    className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 border-b border-white/10 py-5"
                  >
                    <span className="font-monument-extended text-grey-light text-sm">
                      {String(FIRST_NUMBER[index] + number).padStart(2, "0")}
                    </span>
                    <h4 className="font-monument-extended text-sm text-white uppercase">
                      {subproject.name}
                    </h4>
                    <p className="col-start-2 text-sm leading-relaxed text-white/60">
                      {tDivisions(`subprojects.${subproject.key}`)}
                    </p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        {/* the scene stays on screen while the divisions scroll past */}
        <div aria-hidden="true" className="hidden lg:col-span-7 lg:block">
          <div className="sticky top-[80px] flex h-[calc(100svh-80px)] flex-col justify-center py-6">
            <div className="relative min-h-0 flex-1">
              {DivisionScene3D !== null && live ? (
                <DivisionScene3D
                  station={active}
                  className="absolute inset-0"
                />
              ) : (
                <DivisionSceneVideo
                  station={active}
                  className="absolute inset-0"
                />
              )}
            </div>
            <div className="font-monument-extended flex items-center gap-4 pt-4 text-xs text-white uppercase">
              <span className="flex gap-1.5">
                {DIVISIONS.map((division, index) => (
                  <span
                    key={division.key}
                    className={cn(
                      "h-0.5 w-8 transition-colors duration-500",
                      index === active ? "bg-crimson" : "bg-white/20",
                    )}
                  />
                ))}
              </span>
              {tDivisions(`${DIVISIONS[active].key}.name`)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
