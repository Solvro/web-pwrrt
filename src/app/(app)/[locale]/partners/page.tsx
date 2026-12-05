import { getPartnersByType } from "@/functions/partners";
import { buildPartnerGlobe } from "@/lib/partner-globe";
import { staticPageMetadata } from "@/lib/seo";

import { PartnersCta } from "./_components/partners-cta";
import { PartnersHero } from "./_components/partners-hero";
import { PartnersList } from "./_components/partners-list";

export const dynamic = "force-dynamic";

export const generateMetadata = staticPageMetadata("partners", "/partners");

export default async function Partners() {
  const sponsors = await getPartnersByType();
  const partners = Object.values(sponsors).flat();
  const globe = buildPartnerGlobe(partners);

  return (
    // DRAFT (December 2026): no background of its own, so the site background (lines) shows through
    <div className="pt-[100px] md:pt-[80px]">
      <PartnersHero
        clusters={globe.clusters}
        partnerCount={partners.length}
        placeCount={globe.placeCount}
      />
      <PartnersList sponsors={sponsors} />
      <PartnersCta />
    </div>
  );
}
