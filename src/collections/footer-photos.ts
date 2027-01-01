import type { CollectionConfig } from "payload";

import { ADMIN_GROUPS } from "./admin-groups";

/** Photos uploaded on racing-pwr.pl/stopka (see `app/api/email-footer/photo`). */
export const FooterPhotos: CollectionConfig = {
  slug: "footerPhotos",
  labels: {
    singular: "Zdjęcie do stopki mailowej",
    plural: "Zdjęcia do stopek mailowych",
  },
  access: {
    // Mail apps have to load the files; the list of people stays in the panel.
    read: ({ req, isReadingStaticFile }) =>
      Boolean(req.user) || isReadingStaticFile === true,
  },
  admin: {
    group: ADMIN_GROUPS.files,
    description:
      "Zdjęcia dodane na racing-pwr.pl/stopka. Usunięcie zdjęcia usuwa je też z wysłanych już maili tej osoby.",
    useAsTitle: "name",
    defaultColumns: ["filename", "name", "createdAt"],
  },
  upload: {
    mimeTypes: ["image/png"],
    // Only without S3 (local development).
    staticDir: "media/footer-photos",
  },
  fields: [
    {
      name: "name",
      label: "Imię i nazwisko",
      type: "text",
      required: true,
    },
  ],
};
