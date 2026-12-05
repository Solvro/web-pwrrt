import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

import { RecaptchaScript } from "@/components/recaptcha-script";
import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { getContactData } from "@/functions/contact";
import { getFooterSectionData } from "@/functions/footer-section";
import { staticPageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { TeamMember } from "@/payload-types";

import { ContactPersonCard } from "./_components/contact-person";
import type { ContactPerson } from "./_components/contact-person";
import { sortRoles } from "./_components/utils";
import { ContactReportForm } from "./contact-report";
import { ErrorReportForm } from "./error-report";

export const generateMetadata = staticPageMetadata("contact", "/contact");

const LINK_CLASS =
  "font-monument-extended decoration-crimson text-lg break-all text-white underline-offset-8 hover:underline sm:text-2xl";

export default async function ContactPage() {
  const [t, tNavigation, contactData, footerData] = await Promise.all([
    getTranslations("contactUs"),
    getTranslations("navigation"),
    getContactData(),
    getFooterSectionData(),
  ]);
  const phoneNumber = contactData.phoneNumber.trim();
  const phoneHref = phoneNumber.replaceAll(/\s+/g, "");
  // One team e-mail for the whole site: edited in the admin panel (Footer → E-mail).
  const teamEmail = footerData.email.trim();

  // People removed from the team are skipped instead of breaking the page.
  const people: ContactPerson[] = (contactData.people ?? []).flatMap(
    (person: { member?: string | TeamMember }) => {
      const member = typeof person.member === "object" ? person.member : null;
      if (member === null) {
        return [];
      }
      const currentRole = member.roles[0]?.role ?? "";
      const sorted = sortRoles(
        member.roles.map((role) => ({
          role: role.role,
          bolidName: role.bolidName,
          department: role.department,
        })),
      );
      // the newest entry is the role shown in red, unless it is a different one
      const earlier =
        sorted.at(0)?.role === currentRole ? sorted.slice(1) : sorted;
      return [
        {
          id: member.id,
          name: member.name,
          surname: member.surname,
          currentRole,
          earlierRoles: earlier.map(({ role, bolidName }) => ({
            role,
            bolidName,
          })),
          email: member.email,
          phoneNumber: member.phoneNumber,
          profile:
            member.profile !== null && typeof member.profile === "object"
              ? member.profile
              : null,
        },
      ];
    },
  );

  return (
    // DRAFT (December 2026): redesigned like /partners – no background of its own, so the site background (lines) shows through
    <div className="pt-[100px] md:pt-[80px]">
      <RecaptchaScript />

      <section className={cn(PAGE_GUTTER, "pt-4 pb-16")}>
        <SectionLabel number={1}>{tNavigation("contact")}</SectionLabel>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-12 lg:gap-x-12">
          <div className="flex flex-col gap-10 lg:col-span-5">
            <h1 className="font-monument-extended text-3xl text-white uppercase sm:text-5xl">
              {t("contactWithUs")}
            </h1>
            <dl className="flex flex-col gap-6 border-t border-white/10 pt-6">
              <div className="flex flex-col gap-2">
                <dt className="text-xs tracking-widest text-white/50 uppercase">
                  {t("emailLabel")}
                </dt>
                <dd>
                  <a href={`mailto:${teamEmail}`} className={LINK_CLASS}>
                    {teamEmail}
                  </a>
                </dd>
              </div>
              <div className="flex flex-col gap-2">
                <dt className="text-xs tracking-widest text-white/50 uppercase">
                  {t("phoneLabel")}
                </dt>
                <dd>
                  <a href={`tel:${phoneHref}`} className={LINK_CLASS}>
                    {phoneNumber}
                  </a>
                </dd>
              </div>
            </dl>
            <Link
              href="/partners"
              className="group font-monument-extended flex w-fit items-center gap-4 text-sm text-white uppercase"
            >
              <span className="bg-crimson flex size-10 items-center justify-center transition-colors group-hover:bg-white group-hover:text-black">
                <FiArrowRight aria-hidden="true" className="size-4" />
              </span>
              {t("becomePartner")}
            </Link>
          </div>

          <div className="border border-[#3a2a2b] bg-black p-6 md:p-10 lg:col-span-6 lg:col-start-7">
            <h2 className="font-monument-extended text-xl text-white uppercase md:text-2xl">
              {t("writeLabel")}
            </h2>
            <div className="mt-8">
              <ContactReportForm />
            </div>
            <div className="mt-8 border-t border-white/10 pt-6">
              <ErrorReportForm />
            </div>
          </div>
        </div>
      </section>

      {people.length > 0 ? (
        <section className={cn(PAGE_GUTTER, "pb-24")}>
          <SectionLabel number={2}>{t("peopleLabel")}</SectionLabel>
          <p className="text-grey-light -mt-4 mb-12 max-w-2xl">
            {t("theyWillAnswer").replace(/:$/, "")}
          </p>
          <ul className="flex flex-wrap justify-center gap-6 [--cols:1] sm:[--cols:2] lg:[--cols:3] xl:[--cols:4]">
            {people.map((person) => (
              <ContactPersonCard key={person.id} person={person} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
