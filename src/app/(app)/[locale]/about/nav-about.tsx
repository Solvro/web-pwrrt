import MeetUsImage from "@public/images/meet_us.jpg";
import { useTranslations } from "next-intl";
import Image from "next/image";

import { PAGE_GUTTER } from "@/components/section-label";
import { cn } from "@/lib/utils";

/**
 * Who the team is, under the top of the About page: the team photo with its bottom-left corner cut at
 * 45 degrees, and the three paragraphs (the first one as the lead).
 */
export function NavAbout() {
  const t = useTranslations("navAbout");

  return (
    <section className={cn(PAGE_GUTTER, "pb-12 md:pb-24")}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:gap-12 lg:grid-cols-12 lg:gap-x-12">
        <div className="relative aspect-[3/2] self-start [clip-path:polygon(0_0,100%_0,100%_100%,72px_100%,0_calc(100%_-_72px))] lg:col-span-5">
          <Image
            src={MeetUsImage}
            alt={t("photoAlt")}
            fill
            placeholder="blur"
            sizes="(min-width: 1024px) 38vw, 100vw"
            className="object-cover"
            style={{ objectPosition: "57%" }}
          />
        </div>
        <div className="flex flex-col gap-4 border-white/10 md:gap-6 lg:col-span-7 lg:border-l lg:pl-12">
          <p className="text-base leading-relaxed text-white md:text-lg">
            {t("paragraph1")}
          </p>
          <p className="text-base leading-relaxed text-white/60 md:text-lg">
            {t("paragraph2")}
          </p>
          <p className="text-base leading-relaxed text-white/60 md:text-lg">
            {t("paragraph3")}
          </p>
        </div>
      </div>
    </section>
  );
}
