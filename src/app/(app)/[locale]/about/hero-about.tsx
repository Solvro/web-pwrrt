"use client";

import HistoryImage from "@public/images/history.jpg";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect } from "react";
import { FiArrowDown } from "react-icons/fi";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { cn } from "@/lib/utils";

// Scroll without adding "#section" to the address, so it stays /about.
function scrollToSection(id: string, behavior: ScrollBehavior) {
  document.querySelector(`#${CSS.escape(id)}`)?.scrollIntoView({ behavior });
}

const SECTIONS = [
  { id: "garage-section", label: "garage" },
  { id: "history-section", label: "teamHistory" },
  { id: "department-section", label: "departments" },
  { id: "formulastudent-section", label: "formulaStudent" },
] as const;

/**
 * Top of the About page in the style of the redesigned subpages: the title with the page's sections as a
 * numbered list (the numbers are the sections' labels further down), and the photo with a 45-degree cut.
 */
export function HeroAbout() {
  const t = useTranslations("heroAbout");
  const tNav = useTranslations("navAbout");
  const tNavigation = useTranslations("navigation");

  // Links from other pages (e.g. /about#history-section) still land on the
  // section, then the "#..." part is removed from the address.
  useEffect(() => {
    const id = decodeURIComponent(globalThis.location.hash.slice(1));
    if (id === "") {
      return;
    }
    scrollToSection(id, "instant");
    globalThis.history.replaceState(
      globalThis.history.state,
      "",
      globalThis.location.pathname + globalThis.location.search,
    );
  }, []);

  return (
    <section className={cn(PAGE_GUTTER, "pb-12 md:pt-4 md:pb-16")}>
      <SectionLabel>{tNavigation("about")}</SectionLabel>

      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 md:gap-12 lg:grid-cols-12 lg:gap-x-12">
        <div className="flex flex-col gap-8 md:gap-12 lg:col-span-6">
          <h1 className="font-monument-extended text-3xl text-white uppercase sm:text-5xl">
            {t("title")}
          </h1>
          <nav aria-label={tNavigation("about")}>
            <ol className="border-t border-white/10">
              {SECTIONS.map((section, index) => (
                <li key={section.id} className="border-b border-white/10">
                  <a
                    href={`#${section.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToSection(section.id, "smooth");
                    }}
                    className="group font-monument-extended flex items-center gap-6 py-4 text-sm text-white uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-base md:py-5"
                  >
                    <span className="text-grey-light w-4 shrink-0">
                      {index + 1}
                    </span>
                    {/* a crimson line runs in from the left on hover, like the section labels' */}
                    <span
                      aria-hidden="true"
                      className="bg-crimson h-0.5 w-0 shrink-0 transition-[width] duration-300 group-hover:w-8"
                    />
                    {tNav(section.label)}
                    <FiArrowDown
                      aria-hidden="true"
                      className="group-hover:text-crimson ml-auto size-5 shrink-0 transition-colors"
                    />
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        {/* one large photo: top-right corner cut at 45 degrees, a speed stripe running along the cut */}
        <div className="relative lg:col-span-5 lg:col-start-8">
          <div
            aria-hidden="true"
            className="bg-crimson absolute inset-0 [clip-path:polygon(calc(100%_-_56px)_0,calc(100%_-_36px)_0,100%_36px,100%_56px)]"
          />
          <div className="relative aspect-[4/5] [clip-path:polygon(0_0,calc(100%_-_72px)_0,100%_72px,100%_100%,0_100%)]">
            <Image
              src={HistoryImage}
              alt={t("photoAlt")}
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 38vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
