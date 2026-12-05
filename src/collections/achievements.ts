import type { CollectionConfig } from "payload";

import { ADMIN_GROUPS } from "./admin-groups";

export const Achievements: CollectionConfig = {
  slug: "achievements",
  labels: {
    singular: "Osiągnięcie",
    plural: "Osiągnięcia",
  },
  admin: {
    group: ADMIN_GROUPS.content,
    description:
      "Wyniki z zawodów, pokazywane na stronie wybranego bolidu (kafelki z logo zawodów).",
    useAsTitle: "title",
    defaultColumns: ["title", "bolid"],
  },
  fields: [
    {
      name: "title",
      label: "Nazwa zawodów",
      type: "text",
      required: true,
      admin: {
        placeholder: "Formula Student Germany 2024",
      },
    },
    {
      name: "results",
      label: "Wyniki",
      labels: { singular: "Wynik", plural: "Wyniki" },
      type: "array",
      fields: [
        {
          name: "result",
          label: "Wynik",
          type: "text",
          required: true,
          admin: {
            placeholder: "3. miejsce – Endurance",
          },
        },
      ],
    },
    // The field names are swapped compared to how the site uses them:
    // `backgroundImage` is shown as the small logo and `raceLogo` as the big
    // background. Labels describe what really happens on the site, so the
    // stored data does not have to be migrated.
    {
      name: "backgroundImage",
      label: "Logo zawodów (małe)",
      type: "upload",
      relationTo: "media",
      required: true,
      admin: {
        position: "sidebar",
        description: "Małe logo na kafelku, najlepiej poziome PNG.",
      },
    },
    {
      name: "raceLogo",
      label: "Zdjęcie w tle (duże)",
      type: "upload",
      relationTo: "media",
      required: true,
      admin: {
        position: "sidebar",
        description: "Duże zdjęcie w tle kafelka.",
      },
    },
    {
      name: "bolid",
      label: "Bolid",
      type: "relationship",
      relationTo: "bolids",
      required: true,
      admin: {
        description: "Na stronie którego bolidu pokazać ten wynik.",
      },
    },
  ],
};
