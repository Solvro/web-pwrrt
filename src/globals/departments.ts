import type { GlobalConfig } from "payload";

import { ADMIN_GROUPS, NOT_SHOWN_ON_SITE } from "../collections/admin-groups";

const Departments: GlobalConfig = {
  slug: "departments",
  label: "Działy (strona O nas)",
  access: { read: () => true },
  admin: {
    group: ADMIN_GROUPS.unused,
    description: `${NOT_SHOWN_ON_SITE} Działy na stronie „O nas” są dziś wpisane w kodzie.`,
  },
  fields: [
    {
      name: "departments",
      label: "Działy",
      labels: { singular: "Dział", plural: "Działy" },
      type: "array",
      fields: [
        { name: "name", label: "Nazwa", type: "text", required: true },
        {
          name: "description",
          label: "Opis",
          type: "textarea",
          required: true,
        },
        {
          name: "image",
          label: "Zdjęcie",
          type: "upload",
          relationTo: "media",
          required: true,
        },
      ],
    },
  ],
};

export default Departments;
