import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { CookieSettingsButton } from "@/components/cookie-consent";
import { RichText } from "@/components/payload/rich-text";
import { PAGE_GUTTER } from "@/components/section-label";
import { getPrivacyPolicy } from "@/functions/privacy-policy";
import { staticPageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const generateMetadata = staticPageMetadata("privacy", "/privacy");

/** The privacy policy from the admin panel ("Polityka prywatności"); no page while it has no text. */
export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const policy = await getPrivacyPolicy(locale);
  if (policy === null) {
    notFound();
  }
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "privacyPage",
  });
  const updated =
    policy.updatedAt == null
      ? null
      : new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(
          new Date(policy.updatedAt),
        );

  return (
    <div className="pt-[100px] md:pt-[80px]">
      <article className={cn(PAGE_GUTTER, "pt-16 pb-24")}>
        <div className="max-w-3xl">
          <h1 className="font-monument-extended text-3xl text-white uppercase sm:text-5xl">
            {t("title")}
          </h1>
          {updated === null ? null : (
            <p className="mt-4 text-sm text-white/50">
              {t("updated", { date: updated })}
            </p>
          )}
          <RichText
            data={policy.content}
            className="mt-10 text-base leading-relaxed text-white md:text-lg"
          />
          {process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID ? (
            <CookieSettingsButton className="font-monument-extended hover:border-crimson hover:bg-crimson mt-12 border border-white px-6 py-3 text-xs text-white uppercase no-underline hover:no-underline" />
          ) : null}
        </div>
      </article>
    </div>
  );
}
