import type { GlobalConfig } from "payload";

import { ADMIN_GROUPS } from "../collections/admin-groups";

const Contact: GlobalConfig = {
  slug: "contact",
  label: "Strona kontaktu",
  access: { read: () => true },
  admin: {
    group: ADMIN_GROUPS.settings,
    description:
      "Telefon i osoby kontaktowe na stronie /contact. Adres e-mail zespołu ustawiasz w „Stopce”.",
  },
  fields: [
    {
      name: "phoneNumber",
      label: "Główny numer telefonu",
      type: "text",
      defaultValue: "+48 510 550 505",
      required: true,
      admin: {
        description: "Pokazywany pod adresem e-mail na górze strony kontaktu.",
      },
    },
    {
      name: "people",
      label: "Osoby kontaktowe",
      labels: { singular: "Osoba", plural: "Osoby" },
      type: "array",
      admin: {
        description:
          "Karty osób w sekcji „Oni odpowiedzą na twoje pytania”, w tej kolejności.",
      },
      fields: [
        {
          name: "member",
          label: "Członek zespołu",
          type: "relationship",
          relationTo: "teamMembers",
          required: true,
        },
      ],
    },
  ],
};

export default Contact;
