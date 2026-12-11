/* eslint-disable unicorn/prevent-abbreviations */
import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Open_Sans } from "next/font/google";
import { notFound } from "next/navigation";

import { ClientProviders } from "@/components/client-providers";
import { CookieConsent } from "@/components/cookie-consent";
import { DraftSwitcher } from "@/components/draft/draft-switcher";
import { SiteBackground } from "@/components/draft/site-background";
import { Navbar } from "@/components/navbar";
import { PageLoader } from "@/components/page-loader";
import { FooterSection } from "@/components/section/FooterSection";
import { getBannerData } from "@/functions/banner";
import { getPrivacyPolicy } from "@/functions/privacy-policy";
import { routing } from "@/i18n/routing";
import { SITE_URL, pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { ToasterProvider } from "@/providers/toaster-provider";

import "./globals.css";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const openSansFont = Open_Sans({ subsets: ["latin"] });

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      template: t("titleTemplate"),
      default: t("titleDefault"),
    },
    description: t("description"),
    authors: [{ name: "(name) creative" }],
    robots: "index, follow",
    keywords: [
      "PWR Racing Team",
      "PWR Racing",
      "PWR",
      "Formula Student",
      "Formula Student Wrocław",
      "Formula Student Poland",
      "Formula Student Europe",
      "pwrrt",
      "pwrracing",
      "wrocław",
      "politechnika wrocławska",
      "wrocław racing team",
    ],
    twitter: { card: "summary_large_image" },
    // Pages override this with their own canonical URL (see lib/seo.ts).
    openGraph: pageMetadata({ locale }).openGraph,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!locale || !routing.locales.includes(locale as "pl" | "en")) {
    notFound();
  }
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- see src/i18n/request.ts
  setRequestLocale(locale as "pl" | "en");

  const [bannerItems, privacyPolicy] = await Promise.all([
    getBannerData(),
    getPrivacyPolicy(locale),
  ]);
  const gaId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;

  return (
    <html lang={locale}>
      <body className={cn(openSansFont.className, "overflow-x-hidden")}>
        <PageLoader />
        <NextIntlClientProvider>
          <ClientProviders>
            <SiteBackground />
            <Navbar bannerItems={bannerItems} />
            {children}
            <FooterSection />
            <ToasterProvider />
            {/* Google Analytics only after the visitor agrees */}
            {gaId ? (
              <CookieConsent
                gaId={gaId}
                privacyPolicy={privacyPolicy !== null}
              />
            ) : null}
            {process.env.NODE_ENV === "development" ? <DraftSwitcher /> : null}
          </ClientProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
