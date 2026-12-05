import type { CollectionConfig } from "payload";

import { ADMIN_GROUPS, NOT_SHOWN_ON_SITE } from "./admin-groups";

export const Bolids: CollectionConfig = {
  slug: "bolids",
  labels: {
    singular: "Bolid",
    plural: "Bolidy",
  },
  orderable: true,
  admin: {
    group: ADMIN_GROUPS.content,
    description:
      "Bolidy na stronie głównej i na stronach /bolid. Kolejność ustawiasz przeciągając wiersze (najwyżej = najnowszy). Bolid zapisany jako szkic (bez publikacji) pokazuje się jako „w budowie”.",
    useAsTitle: "name",
    defaultColumns: ["name", "year", "mass", "power", "_status"],
  },
  versions: {
    drafts: true,
  },
  fields: [
    {
      name: "name",
      label: "Nazwa",
      type: "text",
      required: true,
      unique: true,
      admin: {
        placeholder: "RT14e",
        description:
          "Używana w adresie strony (racing-pwr.pl/pl/bolid/RT14e) i do przypisania członków zespołu – musi być identyczna jak „Bolid” w rolach członków.",
      },
    },
    {
      name: "year",
      label: "Rok",
      type: "text",
      required: true,
      admin: {
        placeholder: "2024",
      },
    },
    {
      name: "short_description",
      type: "text",
      label: "Krótki opis",
      required: true,
      localized: true,
      admin: {
        placeholder: "RT14e to nasz trzeci bolid elektryczny...",
        description:
          "Widoczny na stronie bolidu, w wynikach Google i przy udostępnianiu linku.",
      },
    },
    {
      name: "acceleration",
      type: "text",
      label: "Przyspieszenie 0–100 km/h [s]",
      required: true,
      admin: {
        placeholder: "4.5",
        description: "Sama liczba sekund, z kropką: 3.2",
      },
    },
    {
      name: "mass",
      type: "number",
      label: "Masa [kg]",
      required: true,
      admin: {
        placeholder: "256",
      },
    },
    {
      name: "power",
      type: "text",
      label: "Moc",
      required: true,
      admin: {
        placeholder: "87HP / 2 x 50 kW",
      },
    },
    {
      name: "image",
      label: "Zdjęcie bolidu",
      type: "upload",
      required: true,
      relationTo: "media",
      admin: {
        position: "sidebar",
        description:
          "Najlepiej PNG z przezroczystym tłem. Widoczne w karuzeli na stronie głównej i na stronie bolidu.",
      },
    },
    {
      name: "parts",
      type: "array",
      label: "Części",
      labels: { singular: "Część", plural: "Części" },
      admin: {
        position: "sidebar",
        description: NOT_SHOWN_ON_SITE,
      },
      fields: [
        {
          name: "partName",
          type: "text",
          label: "Nazwa części",
          required: true,
          admin: {
            placeholder: "powertrain",
          },
        },
        {
          name: "description",
          type: "text",
          label: "Opis części",
          required: true,
          admin: {
            placeholder: "Moc 50kW",
          },
        },
      ],
    },
    {
      name: "gallery",
      type: "array",
      label: "Galeria",
      labels: { singular: "Zdjęcie", plural: "Zdjęcia" },
      admin: {
        description: NOT_SHOWN_ON_SITE,
      },
      fields: [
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
