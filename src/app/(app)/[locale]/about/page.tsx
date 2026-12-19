import config from "@payload-config";
import { getPayload } from "payload";

import { HistorySection } from "@/components/section/HistorySection";
import { JoinusSection } from "@/components/section/JoinusSection";
import { staticPageMetadata } from "@/lib/seo";

// import { SponsorsSection } from "@/components/section/SponsorsSection";

import { DepartmentsAbout } from "./DepartmentsAbout";
import { FormulaStudentAbout } from "./FormulaStudentAbout";
import { GarageAbout } from "./garage-about";
import { HeroAbout } from "./hero-about";
import { InternationalAbout } from "./international-about";
import { NavAbout } from "./nav-about";

export const generateMetadata = staticPageMetadata("about", "/about");

export const dynamic = "force-dynamic";

export default async function AboutUs() {
  const payload = await getPayload({ config });
  const teamStats = await payload.findGlobal({
    slug: "team-stats",
  });

  return (
    // the top, the divisions and Formula Student redesigned (December 2026) like /joinus: no background of
    // their own (the divisions are pitch black), so the site background shows through; garage, history and
    // international keep the old look for now
    <div className="pt-16 md:pt-[80px]">
      <HeroAbout />
      <NavAbout />
      <GarageAbout />
      <HistorySection aboutUs teamStats={teamStats} />
      <InternationalAbout />
      <DepartmentsAbout />
      <FormulaStudentAbout />
      {/* <SponsorsSection /> */}
      <JoinusSection />
    </div>
  );
}
