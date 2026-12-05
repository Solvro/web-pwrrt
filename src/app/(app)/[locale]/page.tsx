import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";

import { BolidSection } from "@/components/section/BolidSection";
import { HeroSection } from "@/components/section/HeroSection";
import { JoinusSection } from "@/components/section/JoinusSection";
import { NewsSection } from "@/components/section/NewsSection";
import { PageSection } from "@/components/section/PageSection";
import { TeamSection } from "@/components/section/TeamSection";
import { getAllBolidsFunction } from "@/functions/bolid";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale });
}

export default async function Home() {
  const locale = await getLocale();
  const bolids = await getAllBolidsFunction(locale);
  const t = await getTranslations({ locale });

  return (
    <div>
      <HeroSection />
      <PageSection sectionNumber={1} header={t("navigation.bolid")}>
        <BolidSection bolids={bolids} />
      </PageSection>
      <PageSection sectionNumber={2} header={t("navigation.team")}>
        <TeamSection />
      </PageSection>
      <PageSection sectionNumber={3} header={t("navigation.joinUs")}>
        <JoinusSection />
      </PageSection>
      <NewsSection sectionNumber={4} />
    </div>
  );
}
