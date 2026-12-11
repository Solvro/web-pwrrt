import { getLocale } from "next-intl/server";

import { getFooterSectionData } from "@/functions/footer-section";
import { getPrivacyPolicy } from "@/functions/privacy-policy";

import { FooterSectionClient } from "./footer-section-client";

export async function FooterSection() {
  const [footerSectionData, privacyPolicy] = await Promise.all([
    getFooterSectionData(),
    getLocale().then(async (locale) => getPrivacyPolicy(locale)),
  ]);

  return (
    <FooterSectionClient
      email={footerSectionData.email}
      phoneNumber={footerSectionData.phone}
      mapLink={footerSectionData.mapLink}
      address={footerSectionData.address}
      zipCode={footerSectionData.zipCode}
      privacyPolicy={privacyPolicy !== null}
    />
  );
}
