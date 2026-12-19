import type { ReactNode } from "react";

import { AccentLine } from "@/components/accent-line";

/** Side padding shared by the redesigned subpages (partners, recruitment, contact). */
export const PAGE_GUTTER = "px-6 md:px-12 lg:px-24 2xl:px-48";

/** Section label of the redesigned subpages: "1 —— PARTNERZY" (number, crimson accent line, name); without a number "—— O NAS". */
export function SectionLabel({
  number,
  children,
}: {
  number?: number;
  children: ReactNode;
}) {
  return (
    <header className="font-monument-extended text-grey-light flex items-center gap-6 py-12 font-normal uppercase sm:gap-12">
      {number}
      {/* the line is shorter on phones, so long names ("OSOBY KONTAKTOWE") still fit */}
      <span className="text-crimson shrink-0 [&>div]:w-12 sm:[&>div]:w-25">
        <AccentLine />
      </span>
      {children}
    </header>
  );
}
