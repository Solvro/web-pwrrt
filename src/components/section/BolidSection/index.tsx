"use client";

import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";

import { SwipeCarousel } from "@/components/swipe-carousel";
import { Link } from "@/i18n/navigation";
import { cn, getUrlFromMedia } from "@/lib/utils";
import type { Bolid } from "@/payload-types";

interface BolidSectionProps {
  /** Published bolids, newest first (loaded on the server). */
  bolids: Bolid[];
}

export function BolidSection({ bolids }: BolidSectionProps) {
  const t = useTranslations("bolidSection");
  const [activeIndex, setActiveIndex] = useState(0);

  const activeBolid = bolids.at(activeIndex) ?? bolids.at(0);
  if (activeBolid === undefined) {
    return null;
  }

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="relative -mx-4 flex w-full lg:-mx-16">
        <SwipeCarousel
          items={bolids.map((bolid, index) => {
            const isActive = index === activeIndex;
            return (
              <article
                key={bolid.id}
                className={cn(
                  "flex flex-col items-start gap-2 text-white transition-all duration-300",
                  {
                    "scale-100 opacity-100": isActive,
                    "scale-95 opacity-60 hover:opacity-80": !isActive,
                  },
                )}
              >
                <div className="relative h-48 w-full overflow-hidden transition-all duration-300 md:h-56 lg:h-72">
                  <Image
                    src={getUrlFromMedia(bolid.image)}
                    alt={bolid.name}
                    fill
                    className="object-contain"
                  />
                </div>
                {/* the chosen car is marked with a crimson rule (crimson text this small would be too dim) */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "mb-2 h-1 w-full transition-colors duration-300",
                    isActive ? "bg-crimson" : "bg-[#3a2a2b]",
                  )}
                />
                <header className="font-pp-monument-extended text-xl">
                  {bolid.name}
                </header>
                <p className="font-pp-monument-extended text-grey-light text-sm">
                  {bolid.year}
                </p>
              </article>
            );
          })}
          slidesPerView={{
            mobile: "basis-1/2",
            tablet: "md:basis-1/3",
            desktop: "lg:basis-1/4",
          }}
          showDots={true}
          squareControls
          className="mb-0"
          onChange={setActiveIndex}
        />
      </div>
      <Link
        href={`/bolid/${activeBolid.name}`}
        className="group font-monument-extended bg-crimson flex items-center gap-3 px-8 py-4 text-sm text-white uppercase transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        {t("moreBolids")} {activeBolid.name}
        <ArrowRight
          size={18}
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:translate-x-1.5"
        />
      </Link>
    </div>
  );
}
