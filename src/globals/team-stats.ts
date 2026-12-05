import type { GlobalConfig } from "payload";

import { ADMIN_GROUPS } from "../collections/admin-groups";

const TeamStats: GlobalConfig = {
  slug: "team-stats",
  label: "Liczby o zespole",
  access: { read: () => true },
  admin: {
    group: ADMIN_GROUPS.settings,
    description: "Animowane liczniki w sekcji historii (strona „O nas”).",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "membersCount",
          label: "Liczba członków",
          type: "number",
          required: true,
        },
        {
          name: "projectsCount",
          label: "Liczba projektów",
          type: "number",
          required: true,
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "achievementsCount",
          label: "Liczba osiągnięć",
          type: "number",
          required: true,
        },
        {
          name: "formulaStudentPlaceCount",
          label: "Miejsce w rankingu Formula Student",
          type: "number",
          required: true,
        },
      ],
    },
  ],
};

export default TeamStats;
