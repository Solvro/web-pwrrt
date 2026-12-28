"use client";

import { useTranslations } from "next-intl";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { cn } from "@/lib/utils";

import type { AboutNumbers } from "./topic-dialog";
import { TopicDialog } from "./topic-dialog";

/**
 * The team, the garage and the last season side by side: one sentence and two numbers each, the rest in a
 * window. The rows of the three columns share one grid, so the numbers and buttons stay level.
 */
export function InShortAbout({ numbers }: { numbers: AboutNumbers }) {
  const t = useTranslations("aboutTop");
  const columns = [
    {
      topic: "who",
      facts: [
        { value: "2009", label: t("facts.founded") },
        { value: String(numbers.members), label: t("facts.members") },
      ],
    },
    {
      topic: "garage",
      id: "garage-section",
      facts: [
        { value: "6", label: t("facts.garages") },
        { value: "90%+", label: t("facts.inHouse") },
      ],
    },
    {
      topic: "abroad",
      facts: [
        { value: "4", label: t("facts.countries") },
        { value: "500+", label: t("facts.worldTeams") },
      ],
    },
  ] as const;

  return (
    <section className={cn(PAGE_GUTTER, "pb-12 md:pb-24")}>
      <SectionLabel number={2}>{t("inShort")}</SectionLabel>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-y-14 lg:grid-cols-3 lg:grid-rows-[auto_auto_auto_auto] lg:gap-y-0">
        {columns.map((column) => (
          <div
            key={column.topic}
            id={"id" in column ? column.id : undefined}
            className="grid scroll-mt-24 content-start gap-y-5 border-white/10 lg:row-span-4 lg:grid-rows-subgrid lg:gap-y-6 lg:border-l lg:px-8 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0"
          >
            <h2 className="font-monument-extended text-xl text-white uppercase">
              {t(`topics.${column.topic}.title`)}
            </h2>
            <p className="text-lg leading-relaxed text-white">
              {t(`topics.${column.topic}.lead`)}
            </p>
            <dl className="grid grid-cols-2 gap-x-4 border-t border-white/10 pt-5">
              {column.facts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex flex-col-reverse justify-end gap-2 border-l border-white/10 pl-4 first:border-l-0 first:pl-0"
                >
                  <dt className="text-sm leading-snug text-white/60">
                    {fact.label}
                  </dt>
                  <dd className="font-monument-extended text-2xl text-white uppercase">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
            <TopicDialog
              topic={column.topic}
              numbers={numbers}
              label={t("more")}
              className="lg:mt-2"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
