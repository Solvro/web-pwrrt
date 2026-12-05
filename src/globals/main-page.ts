import type { GlobalConfig } from "payload";

import { ADMIN_GROUPS, NOT_SHOWN_ON_SITE } from "../collections/admin-groups";

const MainPage: GlobalConfig = {
  slug: "main-page",
  label: "Strona główna",
  access: {
    read: () => true,
  },
  admin: {
    group: ADMIN_GROUPS.unused,
    description: NOT_SHOWN_ON_SITE,
  },
  fields: [
    {
      name: "title",
      label: "Tytuł",
      type: "text",
      required: true,
    },
    {
      name: "description",
      label: "Opis",
      type: "text",
      required: true,
    },
  ],
};

export default MainPage;
