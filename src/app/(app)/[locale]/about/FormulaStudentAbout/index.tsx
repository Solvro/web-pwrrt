"use client";

import { useTranslations } from "next-intl";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { cn } from "@/lib/utils";

import { CompetitionDrawing } from "./drawings";
import { COMPETITIONS, FactCells, GROUPS, SECTION_ID, number } from "./parts";

/**
 * The Formula Student competitions on /about (redesigned December 2026, replacing the flip tiles): pitch
 * black like the divisions above. Every competition gets a crimson line drawing (the track from above, or a
 * technical drawing for the static events) that draws itself in as it scrolls into view; drawing and text
 * swap sides from row to row.
 */
export function FormulaStudentAbout() {
  const t = useTranslations("fsAbout");
  const tSection = useTranslations("fsSection");
  const tNav = useTranslations("navAbout");

  return (
    <section
      id={SECTION_ID}
      className={cn(PAGE_GUTTER, "bg-black pb-16 md:pb-24")}
    >
      <SectionLabel number={4}>{tNav("formulaStudent")}</SectionLabel>

      {/* two columns: the numbers stand under the title, so both sides end level */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <h2 className="font-monument-extended text-2xl text-white uppercase sm:text-4xl lg:col-span-5">
          {tSection("title")}
        </h2>
        <div className="flex flex-col gap-6 border-white/10 lg:col-span-7 lg:row-span-2 lg:border-l lg:pl-12">
          <p className="text-base leading-relaxed text-white md:text-lg">
            {tSection("lead")}
          </p>
          <p className="text-base leading-relaxed text-white/60">
            {tSection("description")}
          </p>
        </div>
        <FactCells className="self-end lg:col-span-5 lg:row-start-2" />
      </div>

      {GROUPS.map((group) => (
        <div key={group.kind} className="mt-16 md:mt-24">
          <h3 className="text-grey-light border-b border-white/10 pb-4 text-sm font-semibold tracking-widest uppercase md:pb-6 md:text-base">
            {t(group.heading)}
          </h3>
          <ol>
            {COMPETITIONS.map((competition, index) =>
              competition.kind === group.kind ? (
                // one column: the line between two competitions is the only one, so each drawing clearly
                // belongs to the text under it
                <li
                  key={competition.key}
                  className="grid grid-cols-[minmax(0,1fr)] items-center gap-4 border-b border-white/30 py-8 lg:grid-cols-12 lg:gap-x-12 lg:border-white/10 lg:py-16"
                >
                  <CompetitionDrawing
                    competition={competition.key}
                    className={cn(
                      "lg:col-span-7",
                      index % 2 === 1 && "lg:order-last lg:col-start-6",
                    )}
                  />
                  <div
                    className={cn(
                      "flex flex-col gap-5 lg:col-span-5",
                      index % 2 === 1 && "lg:col-start-1 lg:row-start-1",
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <span className="font-monument-extended bg-crimson px-2.5 py-1 text-sm text-white">
                        {number(index)}
                      </span>
                      <h4 className="font-monument-extended text-xl text-white uppercase md:text-2xl">
                        {t(`competitions.${competition.key}.title`)}
                      </h4>
                    </div>
                    <p className="text-base leading-relaxed text-white/70">
                      {t(`competitions.${competition.key}.text`)}
                    </p>
                    <div className="grid grid-cols-2 border-white/10 lg:border-t lg:pt-4">
                      <p className="font-monument-extended text-base text-white uppercase">
                        {t(`competitions.${competition.key}.fact1`)}
                      </p>
                      <p className="text-xs leading-snug text-white/50 uppercase">
                        {t(`competitions.${competition.key}.fact2`)}
                      </p>
                    </div>
                  </div>
                </li>
              ) : null,
            )}
          </ol>
        </div>
      ))}
    </section>
  );
}
