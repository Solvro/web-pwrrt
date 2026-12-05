import type { CollectionConfig } from "payload";

import { ADMIN_GROUPS } from "./admin-groups";

export const Media: CollectionConfig = {
  slug: "media",
  labels: {
    singular: "Plik",
    plural: "Zdjęcia i pliki",
  },
  access: {
    read: () => true,
  },
  admin: {
    group: ADMIN_GROUPS.files,
    description:
      "Wszystkie zdjęcia i pliki używane na stronie. Przed wgraniem zmniejsz duże zdjęcia (do ok. 2500 px szerokości) – szybciej się ładują.",
    defaultColumns: ["filename", "alt", "filesize", "updatedAt"],
  },
  upload: {
    // Images and PDFs only.
    mimeTypes: ["image/*", "application/pdf"],
  },
  fields: [
    {
      name: "alt",
      label: "Opis zdjęcia (tekst alternatywny)",
      type: "text",
      localized: true,
      admin: {
        description:
          "Krótko, co jest na zdjęciu, np. „Bolid RT16e na torze w Hockenheim”. Czytają go osoby niewidome i Google.",
      },
    },
  ],
};
