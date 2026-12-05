import type { GlobalConfig } from "payload";

import { ADMIN_GROUPS } from "../collections/admin-groups";

const FooterSection: GlobalConfig = {
  slug: "footer-section",
  label: "Stopka i dane kontaktowe",
  access: {
    read: () => true,
  },
  admin: {
    group: ADMIN_GROUPS.settings,
    description:
      "Dane w stopce na dole każdej strony. Adres e-mail z tego miejsca jest też na stronie kontaktu.",
  },
  fields: [
    {
      name: "email",
      type: "email",
      label: "E-mail zespołu",
      defaultValue: "racing.pwrrt@gmail.com",
      required: true,
      admin: {
        description: "Pokazywany w stopce i na górze strony kontaktu.",
      },
    },
    {
      name: "phone",
      type: "text",
      label: "Numer telefonu",
      defaultValue: "+48 510 550 505",
      required: true,
    },
    {
      type: "row",
      fields: [
        {
          name: "address",
          type: "text",
          label: "Adres",
          defaultValue: "Sopocka 16, Wrocław",
          required: true,
        },
        {
          name: "zipCode",
          type: "text",
          label: "Kod pocztowy i miasto",
          defaultValue: "50-344 Wrocław",
          required: true,
        },
      ],
    },
    {
      name: "mapLink",
      type: "text",
      label: "Link do mapy",
      defaultValue: "https://maps.app.goo.gl/A3E2pEjZndstzrDT8",
      required: true,
      admin: {
        description:
          "Link z Google Maps (Udostępnij → Kopiuj link). Otwiera się po kliknięciu adresu.",
      },
    },
  ],
};

export default FooterSection;
