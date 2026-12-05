import type { ReactNode } from "react";

import { AccentLine } from "@/components/accent-line";
import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { cn } from "@/lib/utils";

export function PageSection({
  children,
  sectionNumber,
  header,
  isRedBackground = false,
}: {
  children: ReactNode;
  sectionNumber: number;
  header: string;
  isRedBackground?: boolean;
}) {
  return (
    <section
      className={cn(
        PAGE_GUTTER,
        "py-12",
        // DRAFT: no background of its own, so the page's faint lines show through
        isRedBackground && "bg-crimson",
      )}
    >
      {isRedBackground ? (
        <header className="font-monument-extended flex items-center gap-6 py-12 font-normal text-white uppercase sm:gap-12">
          {sectionNumber}
          <AccentLine />
          {header}
        </header>
      ) : (
        // same label as the redesigned subpages: grey name, crimson line
        <SectionLabel number={sectionNumber}>{header}</SectionLabel>
      )}
      {children}
    </section>
  );
}
