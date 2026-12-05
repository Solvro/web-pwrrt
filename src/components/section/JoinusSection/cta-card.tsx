import { useTranslations } from "next-intl";
import type { StaticImageData } from "next/image";
import Image from "next/image";
import type { ComponentProps } from "react";
import { FiArrowRight } from "react-icons/fi";

import { AccentLine } from "@/components/accent-line";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Tile in the design system's style: square black box with a hairline frame (crimson on hover), the photo
 * with its top-right corner cut at 45 degrees and a speed stripe along the cut, the label with a crimson
 * line, one sentence and a crimson square arrow. The whole tile is the link.
 */
export function CtaCard({
  section,
  image,
  className,
}: {
  section: "team" | "partners";
  image: StaticImageData;
  /** Crop of the photo (transform origin and object position); the photo is zoomed in. */
  className?: string;
}) {
  const t = useTranslations("joinusSection");
  const href: ComponentProps<typeof Link>["href"] =
    section === "team" ? "/joinus" : "/partners";
  const title = t(`${section}.title`);
  const text = t(`${section}.text`);

  return (
    <Link
      href={href}
      className="group hover:border-crimson flex h-full flex-col border border-[#3a2a2b] bg-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
    >
      <div className="relative">
        <div
          aria-hidden="true"
          className="bg-crimson absolute inset-0 z-10 [clip-path:polygon(calc(100%_-_48px)_0,calc(100%_-_32px)_0,100%_32px,100%_48px)]"
        />
        <div className="relative aspect-[4/3] overflow-hidden [clip-path:polygon(0_0,calc(100%_-_64px)_0,100%_64px,100%_100%,0_100%)]">
          <Image
            className={cn(
              "absolute inset-0 size-full scale-130 object-cover transition-transform duration-700 group-hover:scale-135",
              className,
            )}
            alt=""
            src={image}
            sizes="(min-width: 768px) 45vw, 100vw"
          />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-5 p-6 md:p-8">
        <div className="font-monument-extended text-grey-light flex items-center gap-4 text-xs uppercase sm:text-sm">
          <span className="text-crimson shrink-0 [&>div]:w-10 sm:[&>div]:w-16">
            <AccentLine />
          </span>
          <h3>{title}</h3>
        </div>
        <p className="text-lg leading-snug text-white md:text-2xl">{text}</p>
        <span className="font-monument-extended mt-auto flex items-center gap-4 pt-2 text-sm text-white uppercase">
          <span className="bg-crimson flex size-10 shrink-0 items-center justify-center transition-colors group-hover:bg-white group-hover:text-black">
            <FiArrowRight aria-hidden="true" className="size-4" />
          </span>
          {t("buttonText")}
        </span>
      </div>
    </Link>
  );
}
