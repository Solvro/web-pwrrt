"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import { PAGE_GUTTER } from "@/components/section-label";
import { Link } from "@/i18n/navigation";
import {
  openCookieSettings,
  setConsent,
  useConsent,
  useCookieSettingsOpen,
} from "@/lib/cookie-consent";
import { cn } from "@/lib/utils";

/** Google Analytics cookies: _ga, _ga_<id>, and the older _gid and _gat. */
const ANALYTICS_COOKIE = /^_(?:ga|gid|gat)(?:_.*)?$/;

/** Removes Google Analytics cookies, also those set on the parent domain (racing-pwr.pl for www.). */
function clearAnalyticsCookies() {
  const names = document.cookie
    .split(";")
    .map((cookie) => cookie.trim().split("=")[0])
    .filter((name) => ANALYTICS_COOKIE.test(name));
  const parts = globalThis.location.hostname.split(".");
  const domains = [
    "",
    ...parts.slice(0, -1).map((_, index) => parts.slice(index).join(".")),
  ];
  for (const name of names) {
    for (const domain of domains) {
      // eslint-disable-next-line unicorn/no-document-cookie -- the Cookie Store API is missing in Safari and Firefox
      document.cookie = `${name}=; Max-Age=0; path=/${domain === "" ? "" : `; domain=${domain}`}`;
    }
  }
}

// the same for both answers, so declining is as easy to see as accepting
const CHOICE_BUTTON =
  "font-monument-extended flex-1 border border-white px-6 py-3 text-xs text-white uppercase transition-colors hover:border-crimson hover:bg-crimson focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:flex-none";

/**
 * The question about analytics cookies, at the bottom of the page until answered, and Google Analytics,
 * which loads only after "Accept". Declining (or not answering) also removes its cookies left from
 * before, and stops it if it was accepted earlier on this page.
 */
export function CookieConsent({
  gaId,
  privacyPolicy,
}: {
  gaId: string;
  /** Whether the privacy policy has text (otherwise there is no page to link to). */
  privacyPolicy: boolean;
}) {
  const t = useTranslations("cookieConsent");
  const consent = useConsent();
  const settingsOpen = useCookieSettingsOpen();
  const firstButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (consent === "unknown") {
      return;
    }
    // Google's switch for stopping a tag that has already loaded
    (globalThis as unknown as Record<string, boolean>)[`ga-disable-${gaId}`] =
      consent !== "granted";
    if (consent !== "granted") {
      clearAnalyticsCookies();
    }
  }, [consent, gaId]);

  // opened again from the footer: keyboard focus goes to the question
  useEffect(() => {
    if (settingsOpen) {
      firstButton.current?.focus();
    }
  }, [settingsOpen]);

  const open = consent === "unset" || (settingsOpen && consent !== "unknown");

  return (
    <>
      {consent === "granted" ? <GoogleAnalytics gaId={gaId} /> : null}
      {open ? (
        <section
          aria-labelledby="cookie-consent-title"
          className="fixed inset-x-0 bottom-0 z-[90] border-t border-[#3a2a2b] bg-black"
        >
          <div
            className={cn(
              PAGE_GUTTER,
              "flex flex-col gap-6 py-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12",
            )}
          >
            <div className="flex max-w-3xl flex-col gap-3">
              <h2
                id="cookie-consent-title"
                className="font-monument-extended flex items-center gap-3 text-sm text-white uppercase"
              >
                <span
                  aria-hidden="true"
                  className="bg-crimson h-0.5 w-6 shrink-0"
                />
                {t("title")}
              </h2>
              <p className="text-grey-light text-sm leading-relaxed">
                {t("text")}
                {privacyPolicy ? (
                  <>
                    {" "}
                    <Link
                      href="/privacy"
                      className="decoration-crimson text-white underline decoration-2 underline-offset-4"
                    >
                      {t("policy")}
                    </Link>
                  </>
                ) : null}
              </p>
              {consent === "unset" ? null : (
                <p className="text-xs text-white/50">
                  {t("current", { choice: consent })}
                </p>
              )}
            </div>
            <div className="flex shrink-0 gap-3">
              <button
                ref={firstButton}
                type="button"
                className={CHOICE_BUTTON}
                onClick={() => {
                  setConsent("denied");
                }}
              >
                {t("decline")}
              </button>
              <button
                type="button"
                className={CHOICE_BUTTON}
                onClick={() => {
                  setConsent("granted");
                }}
              >
                {t("accept")}
              </button>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

/** "Cookie settings": opens the question again (in the footer and on the privacy policy page). */
export function CookieSettingsButton({ className }: { className?: string }) {
  const t = useTranslations("footer");
  return (
    <button
      type="button"
      onClick={openCookieSettings}
      className={cn(
        "decoration-crimson cursor-pointer py-1 text-white/70 decoration-2 underline-offset-4 transition-colors duration-300 hover:text-white hover:underline",
        className,
      )}
    >
      {t("cookieSettings")}
    </button>
  );
}
