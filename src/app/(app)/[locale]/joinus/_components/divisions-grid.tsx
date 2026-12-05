import { getTranslations } from "next-intl/server";
import Image from "next/image";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { DIVISIONS } from "@/lib/divisions";
import { cn } from "@/lib/utils";

/**
 * The team structure from the About page (3 divisions, 16 subprojects): each division with its photo,
 * what it does and who it is for, next to its subprojects and what each of them does.
 */
export async function DivisionsGrid() {
  const [t, tDivisions, tStructure] = await Promise.all([
    getTranslations("joinUs"),
    getTranslations("divisions"),
    getTranslations("departmentsAbout"),
  ]);

  return (
    <section className={cn(PAGE_GUTTER, "pb-24")}>
      <SectionLabel number={3}>{t("whereToJoin")}</SectionLabel>
      <h2 className="font-monument-extended mb-12 text-2xl text-white uppercase sm:text-4xl">
        {tStructure("title")}
      </h2>
      <ol className="flex flex-col gap-16">
        {DIVISIONS.map((division, index) => (
          <li
            key={division.key}
            id={`pion-${division.key}`}
            className="grid grid-cols-[minmax(0,1fr)] gap-8 border-t border-white/10 pt-10 lg:grid-cols-12 lg:gap-x-12"
          >
            <div className="flex flex-col gap-5 lg:col-span-4">
              <div className="relative aspect-[4/3] [clip-path:polygon(0_0,calc(100%_-_48px)_0,100%_48px,100%_100%,0_100%)]">
                <Image
                  src={division.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 30vw, 100vw"
                  className="object-cover"
                  style={{
                    objectPosition: division.imagePosition ?? "center 20%",
                  }}
                />
              </div>
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-monument-extended text-xl text-white uppercase md:text-2xl">
                  {tDivisions(`${division.key}.name`)}
                </h3>
                <span className="font-monument-extended bg-crimson px-2.5 py-1 text-sm text-white">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="leading-relaxed text-white/70">
                {tDivisions(`${division.key}.description`)}
              </p>
              <p className="border-crimson border-l-2 pl-4 text-sm text-white">
                {tDivisions(`${division.key}.forYou`)}
              </p>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-8">
              <p className="text-xs tracking-widest text-white/50 uppercase">
                {tStructure("sectionSubtitle").replace(/:$/, "")} ·{" "}
                {division.subprojects.length}
              </p>
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
                {division.subprojects.map((subproject) => (
                  <li
                    key={subproject.key}
                    className="hover:border-crimson flex flex-col gap-2 border border-[#3a2a2b] bg-black p-5 transition-colors"
                  >
                    <h4 className="font-monument-extended text-sm text-white uppercase">
                      {subproject.name}
                    </h4>
                    <p className="text-sm leading-relaxed text-white/70">
                      {tDivisions(`subprojects.${subproject.key}`)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
