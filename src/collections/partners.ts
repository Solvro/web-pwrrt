import type { CollectionConfig, TextFieldSingleValidation } from "payload";

import { formatCoordinates, parseCoordinates } from "@/lib/geo";

import { ADMIN_GROUPS } from "./admin-groups";

/** Partner website must be a full address, e.g. https://www.example.com */
export const isValidPartnerWebsite = (value: unknown): boolean =>
  typeof value === "string" && /^https?:\/\/\S+\.\S+/.test(value.trim());

const hasText = (value: unknown) =>
  typeof value === "string" && value.trim() !== "";

/** The town is shown next to the point, so it is required with coordinates. */
const validateCity: TextFieldSingleValidation = (value, { siblingData }) =>
  !hasText((siblingData as { coordinates?: unknown }).coordinates) ||
  hasText(value) ||
  "Wpisz miejscowość albo usuń współrzędne.";

const validateCoordinates: TextFieldSingleValidation = (value) =>
  !hasText(value) ||
  parseCoordinates(value) !== null ||
  "Wklej dwie liczby z kropką, oddzielone przecinkiem, np. 51.10789, 17.03854.";

const Partners: CollectionConfig = {
  slug: "partners",
  labels: {
    singular: "Partner",
    plural: "Partnerzy",
  },
  admin: {
    group: ADMIN_GROUPS.content,
    description:
      "Logotypy na stronach /partners i /partners/join-us, pogrupowane według typu partnera. Siedziba partnera pokazuje się jako punkt na globie.",
    useAsTitle: "name",
    defaultColumns: ["name", "type", "website", "location.city"],
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      label: "Nazwa partnera",
    },
    {
      name: "logo",
      type: "upload",
      relationTo: "media",
      required: true,
      label: "Logo",
      admin: {
        description:
          "Najlepiej PNG lub SVG z przezroczystym tłem. Pusty, przezroczysty albo biały margines wokół logo w PNG i JPG strona obcina sama – nie trzeba go kadrować.",
      },
    },
    {
      name: "website",
      type: "text",
      required: true,
      label: "Strona partnera",
      admin: {
        placeholder: "https://www.example.com",
        description:
          "Pełny adres razem z https:// – kliknięcie logo otwiera tę stronę.",
      },
      validate: (value: string | null | undefined) =>
        isValidPartnerWebsite(value) ||
        "Wpisz pełny adres strony zaczynający się od https://",
    },
    {
      name: "type",
      type: "select",
      label: "Typ partnera",
      required: true,
      options: [
        { label: "Strategiczny", value: "strategic" },
        { label: "Platynowy", value: "platinum" },
        { label: "Złoty", value: "gold" },
        { label: "Srebrny", value: "silver" },
        { label: "Brązowy", value: "bronze" },
      ],
      defaultValue: "bronze",
      admin: {
        description: "Decyduje o sekcji i wielkości logo na stronie.",
      },
    },
    {
      name: "location",
      type: "group",
      label: "Siedziba – punkt na globie",
      admin: {
        description:
          "Punkt na globie na stronie /partners. Wystarczy dokładność do miasta. Zostaw puste, jeśli partner ma się nie pojawiać na globie.",
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "city",
              type: "text",
              label: "Miejscowość",
              admin: {
                width: "50%",
                placeholder: "Wrocław",
                description:
                  "Widoczna po najechaniu na punkt. Wymagana, jeśli są wpisane współrzędne.",
              },
              validate: validateCity,
            },
            {
              name: "coordinates",
              type: "text",
              label: "Współrzędne (z Google Maps)",
              admin: {
                width: "50%",
                placeholder: "51.10789, 17.03854",
                description:
                  "W Google Maps kliknij prawym przyciskiem w miejsce siedziby i kliknij liczby na górze menu – skopiują się. Wklej je tutaj.",
              },
              validate: validateCoordinates,
              hooks: {
                beforeChange: [
                  ({ value }: { value?: unknown }) => {
                    const parsed = parseCoordinates(value);
                    if (parsed !== null) {
                      return formatCoordinates(parsed);
                    }
                    return typeof value === "string" && value.trim() === ""
                      ? null
                      : value;
                  },
                ],
              },
            },
          ],
        },
      ],
    },
  ],
};
export default Partners;
