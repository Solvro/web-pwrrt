import { getTranslations } from "next-intl/server";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { staticPageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

import { DivisionsGrid } from "./_components/divisions-grid";
import { RecruitmentHero } from "./_components/recruitment-hero";

export const generateMetadata = staticPageMetadata("joinus", "/joinus");

export default async function JoinUsPage() {
  const t = await getTranslations("joinUs");

  return (
    // DRAFT (December 2026): redesigned like /partners – no background of its own, so the site background (lines) shows through
    <div className="pt-[100px] md:pt-[80px]">
      <RecruitmentHero />

      <section className={cn(PAGE_GUTTER, "pb-16")}>
        <SectionLabel number={2}>{t("career")}</SectionLabel>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12 lg:gap-x-12">
          <h2 className="font-monument-extended text-2xl text-white uppercase sm:text-4xl lg:col-span-5">
            {t("racingTeamTitle")}
          </h2>
          <div className="flex flex-col gap-6 border-white/10 lg:col-span-7 lg:border-l lg:pl-12">
            <p className="text-base leading-relaxed text-white md:text-lg">
              {t("careerDescription1")}
            </p>
            <p className="text-base leading-relaxed text-white/60 md:text-lg">
              {t("careerDescription2")}
            </p>
          </div>
        </div>
      </section>

      <DivisionsGrid />
    </div>
  );
}
