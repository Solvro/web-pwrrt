import {
  FixedToolbarFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical";
import type { CollectionConfig } from "payload";

import { slugField } from "@/components/payload/fields/slug";

import { ADMIN_GROUPS } from "./admin-groups";

export const News: CollectionConfig = {
  slug: "news",
  labels: {
    singular: "Aktualność",
    plural: "Aktualności",
  },
  versions: {
    drafts: true,
  },
  access: {
    // Visitors (and the public API) see only published news;
    // logged-in editors also see drafts.
    read: ({ req: { user } }) =>
      user ? true : { _status: { equals: "published" } },
  },
  admin: {
    group: ADMIN_GROUPS.content,
    description:
      "Wpisy w sekcji Aktualności. Na stronie pojawiają się dopiero po kliknięciu „Opublikuj zmiany” (w angielskim panelu: „Publish changes”). „Zapisz szkic” zapisuje bez publikowania.",
    useAsTitle: "title",
    defaultColumns: ["title", "publishedAt", "_status", "updatedAt"],
    listSearchableFields: ["title", "slug"],
    livePreview: {
      url: ({ data }) => {
        return `${process.env.NEXT_PUBLIC_SERVER_URL}/pl/news/${data.slug}`;
      },
      breakpoints: [
        {
          label: "Telefon",
          name: "mobile",
          width: 375,
          height: 667,
        },
        {
          label: "Tablet",
          name: "tablet",
          width: 768,
          height: 1024,
        },
        {
          label: "Komputer",
          name: "desktop",
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  fields: [
    {
      type: "upload",
      name: "heroImage",
      label: "Główne zdjęcie",
      required: true,
      relationTo: "media",
      admin: {
        description:
          "Duże zdjęcie na górze wpisu i na liście aktualności. Pokazuje się też przy udostępnianiu linku (Facebook, LinkedIn, Messenger).",
      },
    },
    {
      type: "text",
      name: "title",
      label: "Tytuł",
      required: true,
      localized: true,
    },
    {
      type: "textarea",
      name: "shortDescription",
      label: "Krótki opis",
      required: true,
      localized: true,
      admin: {
        description:
          "1–2 zdania. Widać je na liście aktualności, w wynikach Google i przy udostępnianiu linku.",
      },
    },
    {
      type: "text",
      name: "tags",
      label: "Tagi",
      required: true,
      hasMany: true,
      admin: {
        position: "sidebar",
        description: "Wpisz tag i naciśnij Enter, żeby dodać kolejny.",
      },
    },
    {
      type: "date",
      name: "publishedAt",
      label: "Data publikacji",
      required: true,
      // A function, so every new news gets today's date (not the server start date).
      defaultValue: () => new Date().toISOString(),
      admin: {
        date: {
          pickerAppearance: "dayOnly",
          displayFormat: "dd MMM yyyy",
        },
        position: "sidebar",
        description:
          "Data widoczna przy wpisie. Decyduje o kolejności na liście (najnowsze pierwsze).",
      },
    },
    {
      type: "number",
      name: "howLong",
      label: "Czas czytania (minuty)",
      required: true,
      admin: {
        position: "sidebar",
        placeholder: "3",
      },
    },
    {
      type: "richText",
      name: "content",
      label: "Treść",
      localized: true,
      editor: lexicalEditor({
        // A toolbar always shown above the text, so headings, bold and italic are visible without
        // first selecting text (the default toolbar only appears on a selection).
        features: ({ defaultFeatures }) => [
          ...defaultFeatures,
          FixedToolbarFeature(),
        ],
      }),
      required: true,
    },
    {
      type: "upload",
      name: "images",
      label: "Dodatkowe zdjęcia",
      relationTo: "media",
      hasMany: true,
      admin: {
        description:
          "Pokazują się pod treścią wpisu jako pasek zdjęć do przewijania w bok, w kolejności z tej listy.",
      },
    },
    slugField("title", {
      unique: true,
    }),
  ],
};
