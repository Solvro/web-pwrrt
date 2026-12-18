"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaYoutube,
} from "react-icons/fa6";

import { CookieSettingsButton } from "@/components/cookie-consent";
import { PAGE_GUTTER } from "@/components/section-label";
import { cn } from "@/lib/utils";

import { FooterLink } from "./footer-link";
import { FooterNeonSign } from "./footer-neon-sign";
import { NameCreativeLogo } from "./name-creative-logo";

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

const SOCIAL = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/PWRRacingTeam",
    Icon: FaFacebookF,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/pwr-racing-team/posts/?feedView=all",
    Icon: FaLinkedinIn,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/pwrracingteam",
    Icon: FaInstagram,
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@PWRRacingTeam",
    Icon: FaYoutube,
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@pwrracingteam",
    Icon: FaTiktok,
  },
];

// grey, white with a crimson glow on hover (globals.css)
const CONTACT_LINK = "neon-link text-grey-light py-1 text-[15px]";

/** "Sopocka 16, Wrocław" + "50-344 Wrocław" → "Sopocka 16, 50-344 Wrocław": the city once, after the code. */
function fullAddress(address: string, zipCode: string) {
  const city = zipCode.replace(/^[\d-]+\s*/, "");
  const street =
    city !== "" && address.endsWith(`, ${city}`)
      ? address.slice(0, -(city.length + 2))
      : address;
  return `${street}, ${zipCode}`;
}

/**
 * Site footer in the redesign's style: black with a hairline on top; one row on the page gutter with the
 * team's address, phone and e-mail and its social profiles (the pages are in the navbar, joining and
 * partnering have their own cards); the neon sign ("PWR" with the car from the logo) across the full width;
 * and a bottom bar with the credits and policies. The sign and the row's name light up once the sign comes
 * into view.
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
  const signRef = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const sign = signRef.current;
    if (sign === null) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLit(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(sign);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <footer
      id="section-contact"
      data-neon={lit ? "lit" : undefined}
      className="footer-neon relative border-t border-[#3a2a2b] bg-black"
    >
      <div className={cn(PAGE_GUTTER, "pt-16 md:pt-24")}>
        <div className="flex flex-col gap-5 border-y border-[#3a2a2b] py-5 lg:flex-row lg:items-center lg:gap-12">
          <h2
            className="neon-heading font-monument-extended flex items-center gap-3 text-xs uppercase sm:text-sm lg:w-48 lg:shrink-0"
            style={{ "--delay": "0.3s" } as CSSProperties}
          >
            <span
              className="neon-heading-bar h-0.5 w-6 shrink-0 rounded-full"
              aria-hidden="true"
            />
            {t("contact")}
          </h2>
          <ul className="flex flex-wrap gap-x-8 gap-y-2">
            <li>
              <a
                href={mapLink}
                target="_blank"
                rel="noreferrer"
                className={CONTACT_LINK}
              >
                {fullAddress(address, zipCode)}
              </a>
            </li>
            <li>
              <a href={`tel:${phoneNumber}`} className={CONTACT_LINK}>
                {phoneNumber}
              </a>
            </li>
            <li>
              <a href={`mailto:${email}`} className={CONTACT_LINK}>
                {/* a long address wraps after "@", never mid-word */}
                {email.split("@")[0]}
                <wbr />@{email.split("@").slice(1).join("@")}
              </a>
            </li>
          </ul>
          {/* the icons' 44px targets reach past the row's edges, so the glyphs line up with the text */}
          <ul className="-mx-3 flex flex-wrap lg:ml-auto">
            {SOCIAL.map(({ name, href, Icon }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={name}
                  className="neon-icon text-grey-light grid size-11 place-items-center"
                >
                  <Icon className="size-5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* edge to edge; its box starts with room for the glow (5.75% of the width), so it is pulled up by that */}
      <FooterNeonSign
        ref={signRef}
        className="mt-[calc(4rem_-_5.75%)] md:mt-[calc(6rem_-_5.75%)]"
      />

      <div className={PAGE_GUTTER}>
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
          {/* site credits, in the section labels' style: a crimson dash, then who designed and who built the site */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 uppercase">
            <span aria-hidden="true" className="bg-crimson h-0.5 w-6" />
            <p className="flex items-center gap-3">
              Designed by:
              <NameCreativeLogo className="h-6 w-auto text-white" />
            </p>
            <p className="flex items-center gap-3">
              Built by:
              <Image
                src="/images/solvro-logo.png"
                alt="KN Solvro"
                width={676}
                height={146}
                className="h-5 w-auto"
              />
            </p>
          </div>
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
