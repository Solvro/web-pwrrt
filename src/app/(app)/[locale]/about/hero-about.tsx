"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";

/** Top of the About page: the title and one sentence about the team, right above the timeline. */
export function HeroAbout() {
  const t = useTranslations("aboutTop");
  const tNavigation = useTranslations("navigation");

  // Links from other pages (e.g. /about#garage-section) still land on the
  // section, then the "#..." part is removed from the address.
  useEffect(() => {
    const id = decodeURIComponent(globalThis.location.hash.slice(1));
    if (id === "") {
      return;
    }
    document
      .querySelector(`#${CSS.escape(id)}`)
      ?.scrollIntoView({ behavior: "instant" });
    globalThis.history.replaceState(
      globalThis.history.state,
      "",
      globalThis.location.pathname + globalThis.location.search,
    );
  }, []);

  return (
    <section className={PAGE_GUTTER}>
      <SectionLabel>{tNavigation("about")}</SectionLabel>
      <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
        <h1 className="font-monument-extended text-3xl text-white uppercase sm:text-5xl lg:col-span-6">
          {t("title")}
        </h1>
        <p className="text-lg leading-relaxed text-white md:text-xl lg:col-span-6">
          {t("lead")}
        </p>
      </div>
    </section>
  );
}
