"use client";

import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/** The seven competitions: the four dynamic ones, then the three static (the order the old tiles had). */
export const COMPETITIONS = [
  { key: "acceleration", kind: "dynamic" },
  { key: "skidPad", kind: "dynamic" },
  { key: "autocross", kind: "dynamic" },
  { key: "endurance", kind: "dynamic" },
  { key: "cost", kind: "static" },
  { key: "engineering", kind: "static" },
  { key: "business", kind: "static" },
] as const;
export type Competition = (typeof COMPETITIONS)[number];
export type CompetitionKey = Competition["key"];

export const GROUPS = [
  { kind: "dynamic", heading: "dynamicCompetitions" },
  { kind: "static", heading: "staticCompetitions" },
] as const;

export const SECTION_ID = "formulastudent-section";

export const number = (index: number) => String(index + 1).padStart(2, "0");

const FACTS = ["points", "events", "classes", "driverless"] as const;

/** The competition in numbers (1000 points, 7 events, the classes) as a row of hairline cells. */
export function FactCells({ className }: { className?: string }) {
  const t = useTranslations("fsAbout.facts");
  return (
    <dl
      className={cn(
        "grid grid-cols-2 border-t border-l border-white/10 sm:grid-cols-4",
        className,
      )}
    >
      {FACTS.map((fact) => (
        <div
          key={fact}
          className="flex flex-col-reverse gap-2 border-r border-b border-white/10 p-4"
        >
          <dt className="text-xs leading-snug text-white/60">
            {t(`${fact}.label`)}
          </dt>
          <dd className="font-monument-extended text-lg text-white">
            {t(`${fact}.value`)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
