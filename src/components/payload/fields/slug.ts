import type { TextField } from "payload";

import { formatSlug } from "../utilities/format-slug";

/**
 * URL part of a document (e.g. racing-pwr.pl/pl/news/<slug>).
 * Filled in automatically from `fieldToUse` when left empty.
 */
export const slugField = (
  fieldToUse = "title",
  overrides: { unique?: boolean; required?: boolean } = {},
): TextField => ({
  name: "slug",
  label: "Adres w linku (slug)",
  type: "text",
  index: true,
  admin: {
    position: "sidebar",
    description:
      "Tworzy się sam z tytułu. To końcówka adresu strony, np. racing-pwr.pl/pl/news/premiera-rt16e. Nie zmieniaj po publikacji – stare linki przestaną działać.",
  },
  hooks: {
    beforeValidate: [formatSlug(fieldToUse)],
  },
  ...overrides,
});
