import config from "@payload-config";
import type { Locale } from "next-intl";
import { getLocale } from "next-intl/server";
import { getPayload } from "payload";

import { getAllBolidsFunction } from "@/functions/bolid";
import { getJoinUsData } from "@/functions/join-us";
import { staticPageMetadata } from "@/lib/seo";
import type { Bolid, JoinUs } from "@/payload-types";

import { DepartmentsAbout } from "./DepartmentsAbout";
import { FormulaStudentAbout } from "./FormulaStudentAbout";
import type { TimelineCar } from "./TimelineAbout";
import { TimelineAbout } from "./TimelineAbout";
import type { RecruitmentStatus } from "./cta-about";
import { CtaAbout } from "./cta-about";
import { HeroAbout } from "./hero-about";
import { InShortAbout } from "./in-short-about";

export const generateMetadata = staticPageMetadata("about", "/about");

export const dynamic = "force-dynamic";

const text = (value: string | number | null | undefined) =>
  value === null || value === undefined || value === "" ? null : String(value);

function toTimelineCar(bolid: Bolid): TimelineCar {
  const image = typeof bolid.image === "object" ? bolid.image : null;
  return {
    name: bolid.name,
    year: Number(bolid.year),
    image:
      image?.url == null
        ? null
        : {
            url: image.url,
            width: image.width ?? 1600,
            height: image.height ?? 900,
          },
    power: text(bolid.power),
    mass: text(bolid.mass),
    acceleration: text(bolid.acceleration),
    // a car under construction is a draft in the admin panel
    building: bolid._status === "draft",
  };
}

function recruitmentStatus(joinUs: JoinUs, locale: Locale): RecruitmentStatus {
  if (joinUs.isEnabled === true) {
    return { kind: "open" };
  }
  const start = Date.parse(joinUs.time);
  return start > Date.now()
    ? {
        kind: "from",
        date: new Intl.DateTimeFormat(locale === "pl" ? "pl-PL" : "en-GB", {
          timeZone: "Europe/Warsaw",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(start),
      }
    : { kind: "soon" };
}

export default async function AboutUs() {
  const payload = await getPayload({ config });
  const locale = await getLocale();
  const [teamStats, bolids, joinUs] = await Promise.all([
    payload.findGlobal({ slug: "team-stats" }),
    getAllBolidsFunction(locale, { includeDrafts: true }),
    getJoinUsData(),
  ]);
  const numbers = {
    members: teamStats.membersCount,
    achievements: teamStats.achievementsCount,
    place: teamStats.formulaStudentPlaceCount,
  };

  return (
    // the whole page on black, over the site's background lines
    <div className="bg-black pt-16 md:pt-[80px]">
      <HeroAbout />
      <TimelineAbout
        cars={bolids.map((bolid) => toTimelineCar(bolid)).toReversed()}
        numbers={numbers}
      />
      <InShortAbout numbers={numbers} />
      <DepartmentsAbout />
      <FormulaStudentAbout />
      <CtaAbout recruitment={recruitmentStatus(joinUs, locale)} />
    </div>
  );
}
