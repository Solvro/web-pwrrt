import type { GlobalConfig } from "payload";

import { ADMIN_GROUPS } from "../collections/admin-groups";

const FooterGenerator: GlobalConfig = {
  slug: "footer-generator",
  label: "Generator stopek mailowych",
  access: {
    // The code must not be readable through the public API.
    read: ({ req }) => Boolean(req.user),
  },
  admin: {
    group: ADMIN_GROUPS.settings,
    description: "Ustawienia strony racing-pwr.pl/stopka.",
  },
  fields: [
    {
      name: "photoCode",
      label: "Kod zespołu do wgrywania zdjęć",
      type: "text",
      minLength: 8,
      admin: {
        description:
          "Podaj go członkom zespołu, np. na Slacku. Bez tego kodu nikt nie wgra zdjęcia do stopki. Puste pole wyłącza wgrywanie.",
      },
    },
  ],
};

export default FooterGenerator;
