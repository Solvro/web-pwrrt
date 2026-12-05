import Photo1 from "@public/images/joinus/new_images/photo1.jpg";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { FiArrowUpRight } from "react-icons/fi";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { getJoinUsData } from "@/functions/join-us";
import { cn } from "@/lib/utils";

import { RecruitmentCountdown } from "./recruitment-countdown";

const FACEBOOK_URL = "https://www.facebook.com/PWRRacingTeam";

/** Recruitment status: title, countdown with its bar, form button and a photo with a 45-degree cut. */
export async function RecruitmentHero() {
  const [t, joinUs] = await Promise.all([
    getTranslations("joinUs"),
    getJoinUsData(),
  ]);
  const formLink = joinUs.formLink.trim();
  const isOpen = joinUs.isEnabled === true;

  return (
    <section className={cn(PAGE_GUTTER, "pt-4 pb-16")}>
      <SectionLabel number={1}>{t("pageTitle")}</SectionLabel>

      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-12 lg:gap-x-12">
        <div className="flex flex-col gap-10 lg:col-span-6">
          <h1 className="font-monument-extended text-3xl text-white uppercase sm:text-5xl">
            {t("becomeMember")}
          </h1>
          <RecruitmentCountdown
            target={joinUs.time}
            from={joinUs.countdownFrom}
            isOpen={isOpen}
          />
          <div className="flex flex-wrap gap-3">
            {isOpen && formLink !== "" ? (
              <a
                href={formLink}
                target="_blank"
                rel="noopener noreferrer"
                className="font-monument-extended bg-crimson flex items-center gap-2 px-8 py-4 text-sm text-white uppercase transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                {t("apply")}
                <FiArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            ) : null}
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-monument-extended hover:border-crimson hover:bg-crimson flex items-center gap-2 border border-[#3a2a2b] bg-black px-8 py-4 text-sm text-white uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Facebook
              <FiArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>

        {/* one large photo: top-right corner cut at 45 degrees, a speed stripe running along the cut */}
        <div className="relative lg:col-span-6">
          <div
            aria-hidden="true"
            className="bg-crimson absolute inset-0 [clip-path:polygon(calc(100%_-_56px)_0,calc(100%_-_36px)_0,100%_36px,100%_56px)]"
          />
          <div className="relative aspect-[4/3] [clip-path:polygon(0_0,calc(100%_-_72px)_0,100%_72px,100%_100%,0_100%)]">
            <Image
              src={Photo1}
              alt={t("photoAlt")}
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
