import type { GlobalConfig } from "payload";

import { ADMIN_GROUPS } from "../collections/admin-groups";

const Banner: GlobalConfig = {
  slug: "banner",
  label: "Pasek ogłoszeń",
  access: {
    read: () => true,
  },
  admin: {
    group: ADMIN_GROUPS.settings,
    description:
      "Przewijany pasek z tekstem nad menu, na każdej podstronie. Bez żadnego tekstu pasek się nie pokazuje.",
  },
  fields: [
    {
      name: "items",
      label: "Teksty",
      labels: { singular: "Tekst", plural: "Teksty" },
      type: "array",
      fields: [
        {
          name: "text",
          label: "Tekst",
          type: "text",
          required: true,
          admin: {
            placeholder: "Rekrutacja trwa do 30 listopada!",
          },
        },
      ],
    },
  ],
};

export default Banner;
