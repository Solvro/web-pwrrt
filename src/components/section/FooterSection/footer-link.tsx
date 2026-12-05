"use client";

import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface FooterLinkProps {
  children: ReactNode;
  href: string; // Optional href prop for navigation
  blank?: boolean; // Optional prop to indicate if the link should open in a new tab
  className?: string;
}

/** Footer link: muted white, on hover full white with a crimson underline (crimson text is too dim at this size). */
export function FooterLink({
  children,
  href,
  blank = false,
  className,
}: FooterLinkProps) {
  return (
    <li>
      <Link
        href={href as Route}
        target={blank ? "_blank" : undefined}
        className={cn(
          "decoration-crimson cursor-pointer py-1 text-white/70 decoration-2 underline-offset-4 transition-colors duration-300 hover:text-white hover:underline",
          className,
        )}
      >
        {children}
      </Link>
    </li>
  );
}
