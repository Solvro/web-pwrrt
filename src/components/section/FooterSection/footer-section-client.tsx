"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { PAGE_GUTTER } from "@/components/section-label";
import { cn } from "@/lib/utils";

import { FooterLink } from "./footer-link";

interface FooterSectionClientProps {
  email: string;
  phoneNumber: string;
  mapLink: string;
  address: string;
  zipCode: string;
}

/**
 * One footer column: a short crimson rule and the name in Monument Extended, then its links.
 * On phones the rule sits above the name, so long names ("HEADQUARTERS") fit the half-width column.
 */
function FooterColumn({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <h2 className="font-monument-extended text-grey-light flex flex-col items-start gap-3 text-xs uppercase sm:flex-row sm:items-center sm:text-sm">
        <span className="bg-crimson h-0.5 w-6 shrink-0" aria-hidden="true" />
        {title}
      </h2>
      <ul className="flex flex-col gap-3 text-sm">{children}</ul>
    </div>
  );
}

/**
 * Site footer in the redesign's style: black with a hairline on top, left-aligned columns on the page
 * gutter, the car line from the logo in crimson, and a bottom bar with the credits and policies.
 */
export function FooterSectionClient({
  email,
  phoneNumber,
  mapLink,
  address,
  zipCode,
}: FooterSectionClientProps) {
  const t = useTranslations("footer");

  return (
    <footer
      id="section-contact"
      className="relative border-t border-[#3a2a2b] bg-black"
    >
      <div className={cn(PAGE_GUTTER, "pt-16 md:pt-24")}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:gap-x-12 xl:grid-cols-12">
          <FooterColumn title={t("navigation")} className="xl:col-span-3">
            <FooterLink href="/">{t("home")}</FooterLink>
            <FooterLink href="/bolid">{t("bolid")}</FooterLink>
            <FooterLink href="/about">{t("about")}</FooterLink>
            <FooterLink href="/partners">{t("partners")}</FooterLink>
          </FooterColumn>
          <FooterColumn title="Social" className="xl:col-span-3">
            <FooterLink href="https://www.facebook.com/PWRRacingTeam">
              Facebook
            </FooterLink>
            <FooterLink href="https://www.linkedin.com/company/pwr-racing-team/posts/?feedView=all">
              Linkedin
            </FooterLink>
            <FooterLink href="https://www.instagram.com/pwrracingteam">
              Instagram
            </FooterLink>
            <FooterLink href="https://www.youtube.com/@PWRRacingTeam">
              Youtube
            </FooterLink>
            <FooterLink href="https://www.tiktok.com/@pwrracingteam">
              TikTok
            </FooterLink>
          </FooterColumn>
          <FooterColumn title="PWR Racing Team" className="xl:col-span-3">
            <FooterLink href="/joinus">{t("joinUs")}</FooterLink>
            <FooterLink href="/partners">{t("becomePartner")}</FooterLink>
          </FooterColumn>
          <FooterColumn title={t("headquarters")} className="xl:col-span-3">
            <FooterLink href={mapLink}>{address}</FooterLink>
            <FooterLink href={mapLink} blank>
              {zipCode}
            </FooterLink>
            <FooterLink href={`tel:${phoneNumber}`}>{phoneNumber}</FooterLink>
            <FooterLink href={`mailto:${email}`}>
              {/* a long address wraps after "@", never mid-word */}
              {email.split("@")[0]}
              <wbr />@{email.split("@").slice(1).join("@")}
            </FooterLink>
          </FooterColumn>
        </div>

        {/* Large car line from the logo across the content width, in crimson, its bottom cut off by
            the bar below. Decorative, so hidden from screen readers. */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-16 w-full overflow-hidden md:mt-24"
        >
          <div className="bg-crimson aspect-[1292/239] w-full translate-y-[12%] mask-[url(/images/car-logo.svg)] mask-contain mask-center mask-no-repeat" />
        </div>

        <div className="flex flex-col gap-4 border-t border-[#3a2a2b] py-6 text-xs text-white/50 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col gap-1">
            <p>
              ©{new Date().getFullYear()} PWR RACING TEAM - All rights reserved.
            </p>
            <p>This site is protected by reCAPTCHA and the Google</p>
          </div>
          {/* site credit, in the section labels' style: crimson dash, Monument uppercase */}
          <p className="flex items-center gap-3 uppercase">
            <span aria-hidden="true" className="bg-crimson h-0.5 w-6" />
            Created by
            <span className="font-monument-extended text-white">
              (name) creative
            </span>
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <FooterLink href="/" className="text-white/50">
              {t("privacyPolicy")}
            </FooterLink>
            <FooterLink href="/" className="text-white/50">
              {t("cookiesPolicy")}
            </FooterLink>
            <FooterLink href="/" className="text-white/50">
              {t("rodo")}
            </FooterLink>
          </ul>
        </div>
      </div>
    </footer>
  );
}
