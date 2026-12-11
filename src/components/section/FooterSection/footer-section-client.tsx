"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { CookieSettingsButton } from "@/components/cookie-consent";
import { PAGE_GUTTER } from "@/components/section-label";
import { cn } from "@/lib/utils";

import { FooterLink } from "./footer-link";

interface FooterSectionClientProps {
  email: string;
  phoneNumber: string;
  mapLink: string;
  address: string;
  zipCode: string;
  /** Whether the privacy policy has text: only then is it linked. */
  privacyPolicy: boolean;
}

// Google Analytics is set up (and so asks for consent): the footer offers to change the answer
const ANALYTICS = Boolean(process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID);

const GOOGLE_LINK =
  "decoration-crimson text-white/70 underline decoration-1 underline-offset-2 hover:text-white";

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
  privacyPolicy,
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
          {/* required by Google, as the reCAPTCHA badge of the forms is hidden (globals.css) */}
          <p className="max-w-md">
            {t.rich("recaptcha", {
              privacy: (chunks) => (
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noreferrer"
                  className={GOOGLE_LINK}
                >
                  {chunks}
                </a>
              ),
              terms: (chunks) => (
                <a
                  href="https://policies.google.com/terms"
                  target="_blank"
                  rel="noreferrer"
                  className={GOOGLE_LINK}
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
          {/* site credit, in the section labels' style: crimson dash, Monument uppercase */}
          <p className="flex items-center gap-3 uppercase">
            <span aria-hidden="true" className="bg-crimson h-0.5 w-6" />
            Created by
            <span className="font-monument-extended text-white">
              (name) creative
            </span>
          </p>
          {privacyPolicy || ANALYTICS ? (
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {privacyPolicy ? (
                <FooterLink href="/privacy" className="text-white/50">
                  {t("privacyPolicy")}
                </FooterLink>
              ) : null}
              {ANALYTICS ? (
                <li>
                  <CookieSettingsButton className="text-white/50" />
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
