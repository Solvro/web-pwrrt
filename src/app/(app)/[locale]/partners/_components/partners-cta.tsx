import { getTranslations } from "next-intl/server";

import { Button } from "@/components/button";

/**
 * Crimson block with a 45-degree corner cut and a speed stripe running
 * parallel to it (design system: SpeedStripe).
 */
export async function PartnersCta() {
  const t = await getTranslations("partnersPage");
  return (
    <section className="px-6 pt-8 pb-24 md:px-12 lg:px-24 2xl:px-48">
      <div className="relative">
        <div
          aria-hidden="true"
          className="bg-crimson absolute inset-0 [clip-path:polygon(calc(100%_-_56px)_0,calc(100%_-_36px)_0,100%_36px,100%_56px)]"
        />
        <div className="bg-crimson relative flex flex-col gap-8 p-8 [clip-path:polygon(0_0,calc(100%_-_72px)_0,100%_72px,100%_100%,0_100%)] md:flex-row md:items-center md:justify-between md:p-12 md:pr-24">
          <div className="flex max-w-2xl flex-col gap-4">
            <h2 className="font-monument-extended text-2xl text-white uppercase md:text-3xl">
              {t("ctaTitle")}
            </h2>
            <p className="text-white">{t("mainPhotoDesc")}</p>
          </div>
          <Button
            label={t("zostanPartnerem")}
            redirectPath="/partners/join-us"
            variant="black"
            className="rounded-none px-10 py-4 text-base uppercase md:w-auto"
          />
        </div>
      </div>
    </section>
  );
}
