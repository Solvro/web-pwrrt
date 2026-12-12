import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { FiArrowUpRight } from "react-icons/fi";

import { isValidPartnerWebsite } from "@/collections/partners";
import { AccentLine } from "@/components/accent-line";
import type { PartnersByType } from "@/functions/partners";
import { partnerDisplayName } from "@/lib/partner-globe";
import { partnerLogoUrl } from "@/lib/partner-logo";
import { cn } from "@/lib/utils";
import type { Partner } from "@/payload-types";

interface Tier {
  type: Partner["type"];
  labelKey: "strategiczni" | "platynowi" | "złoci" | "srebrni" | "brązowi";
  /** Columns per breakpoint, read by the tile width (see `--cols`). */
  columns: string;
  imageSizes: string;
}

/** Higher tiers get bigger tiles – every logo stays complete and on white. */
const TIERS: Tier[] = [
  {
    type: "strategic",
    labelKey: "strategiczni",
    columns: "[--cols:2] md:[--cols:3]",
    imageSizes: "(min-width: 768px) 30vw, 45vw",
  },
  {
    type: "platinum",
    labelKey: "platynowi",
    columns: "[--cols:2] md:[--cols:3] xl:[--cols:4]",
    imageSizes: "(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 45vw",
  },
  {
    type: "gold",
    labelKey: "złoci",
    columns: "[--cols:2] md:[--cols:4] xl:[--cols:5]",
    imageSizes: "(min-width: 1280px) 18vw, (min-width: 768px) 22vw, 45vw",
  },
  {
    type: "silver",
    labelKey: "srebrni",
    columns: "[--cols:3] md:[--cols:5] xl:[--cols:6]",
    imageSizes: "(min-width: 1280px) 15vw, (min-width: 768px) 18vw, 30vw",
  },
  {
    type: "bronze",
    labelKey: "brązowi",
    columns: "[--cols:3] md:[--cols:5] xl:[--cols:6]",
    imageSizes: "(min-width: 1280px) 15vw, (min-width: 768px) 18vw, 30vw",
  },
];

function PartnerTile({
  partner,
  imageSizes,
  linkLabel,
}: {
  partner: Partner;
  imageSizes: string;
  linkLabel: string;
}) {
  const name = partnerDisplayName(partner.name);
  const logo = (
    <Image
      src={partnerLogoUrl(partner.logo)}
      alt={name}
      fill
      sizes={imageSizes}
      className="object-contain px-[11%] py-[6%]"
    />
  );
  const tileClass =
    "relative flex aspect-[2/1] items-center justify-center bg-white transition duration-300 group-data-[highlight=true]/tile:ring-[6px] group-data-[highlight=true]/tile:ring-crimson";

  return (
    <li
      data-partner-id={partner.id}
      data-highlight="false"
      className="group/tile w-[calc((100%_-_(var(--cols)_-_1)_*_1rem)_/_var(--cols))] scroll-mt-32"
    >
      {isValidPartnerWebsite(partner.website) ? (
        <a
          href={partner.website.trim()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={linkLabel}
          title={name}
          className={cn(
            tileClass,
            "hover:ring-crimson hover:-translate-y-1 hover:ring-[3px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
          )}
        >
          {logo}
          <FiArrowUpRight
            aria-hidden="true"
            className="text-crimson absolute top-2 right-2 size-4 opacity-0 transition group-hover/tile:opacity-100"
          />
        </a>
      ) : (
        <div title={name} className={tileClass}>
          {logo}
        </div>
      )}
    </li>
  );
}

export async function PartnersList({ sponsors }: { sponsors: PartnersByType }) {
  const t = await getTranslations("partnersPage");

  return (
    <section
      id="lista-partnerow"
      className="px-6 py-12 md:px-12 lg:px-24 2xl:px-48"
    >
      <header className="font-monument-extended text-grey-light flex items-center gap-12 py-12 font-normal uppercase">
        2
        <span className="text-crimson">
          <AccentLine />
        </span>
        {t("listHeading")}
      </header>
      <p className="text-grey-light -mt-4 mb-12 max-w-2xl">{t("listLead")}</p>

      <div className="flex flex-col gap-16">
        {TIERS.map((tier) => {
          const partners = sponsors[tier.type];
          if (partners.length === 0) {
            return null;
          }
          return (
            <section key={tier.type} aria-labelledby={`tier-${tier.type}`}>
              <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-white/10 pb-4">
                <h2
                  id={`tier-${tier.type}`}
                  className="font-monument-extended text-lg text-white uppercase md:text-2xl"
                >
                  {t(tier.labelKey)}
                </h2>
                <span className="font-monument-extended bg-crimson px-2.5 py-1 text-sm text-white md:text-base">
                  {partners.length}
                </span>
              </div>
              <ul
                className={cn(
                  "flex flex-wrap justify-center gap-4",
                  tier.columns,
                )}
              >
                {partners.map((partner) => (
                  <PartnerTile
                    key={partner.id}
                    partner={partner}
                    imageSizes={tier.imageSizes}
                    linkLabel={t("openWebsite", {
                      name: partnerDisplayName(partner.name),
                    })}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}
