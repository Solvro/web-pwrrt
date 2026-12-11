import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";

/**
 * Public address of the production site. Canonical links, the sitemap and
 * link previews always point here, also when the app runs locally.
 */
export const SITE_URL = "https://racing-pwr.pl";

const SITE_NAME = "PWR Racing Team";

const DEFAULT_OG_IMAGE = {
  url: "/images/og-default.jpg",
  width: 1200,
  height: 630,
  alt: SITE_NAME,
};

const OG_LOCALES: Record<Locale, string> = {
  pl: "pl_PL",
  en: "en_US",
};

interface PageMetadataOptions {
  locale: Locale;
  /** Path without the locale prefix, e.g. "/about". Empty string for the home page. */
  path?: string;
  title?: string;
  description?: string;
  /** Absolute or root-relative image URL for link previews. */
  image?: string | null;
  type?: "website" | "article";
}

/**
 * Canonical URL, language versions and link-preview data of a single page.
 * Every page should return this from its metadata, otherwise it inherits
 * the defaults from the layout.
 */
export function pageMetadata({
  locale,
  path = "",
  title,
  description,
  image,
  type = "website",
}: PageMetadataOptions): Metadata {
  const canonical = `/${locale}${path}`;

  return {
    ...(title === undefined ? {} : { title }),
    ...(description === undefined ? {} : { description }),
    alternates: {
      canonical,
      languages: {
        pl: `/pl${path}`,
        en: `/en${path}`,
        // Without a language prefix the site redirects to the visitor's language.
        "x-default": path === "" ? "/" : path,
      },
    },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: OG_LOCALES[locale],
      url: canonical,
      title: title === undefined ? SITE_NAME : `${title} | ${SITE_NAME}`,
      ...(description === undefined ? {} : { description }),
      images:
        image === undefined || image === null || image === ""
          ? [DEFAULT_OG_IMAGE]
          : [{ url: image }],
    },
  };
}

type StaticPage =
  | "about"
  | "team"
  | "partners"
  | "partnersJoin"
  | "joinus"
  | "contact"
  | "news"
  | "privacy";

/**
 * `generateMetadata` for a page with a fixed title and description
 * (texts in messages/*.json → metadata.pages).
 *
 * @example export const generateMetadata = staticPageMetadata("about", "/about");
 */
export function staticPageMetadata(page: StaticPage, path: string) {
  return async function generateMetadata({
    params,
  }: {
    params: Promise<{ locale: string }>;
  }): Promise<Metadata> {
    const { locale: localeParameter } = await params;
    const locale = localeParameter as Locale;
    const t = await getTranslations({
      locale,
      namespace: `metadata.pages.${page}`,
    });
    return pageMetadata({
      locale,
      path,
      title: t("title"),
      description: t("description"),
    });
  };
}
