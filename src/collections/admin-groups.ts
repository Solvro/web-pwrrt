/** Groups in the admin panel side menu. Order of first use decides the menu order. */
export const ADMIN_GROUPS = {
  content: "Treści strony",
  team: "Zespół",
  files: "Pliki",
  settings: "Ustawienia strony",
  unused: "Nieużywane na stronie",
  admin: "Administracja",
} as const;

/** Description for fields and globals that the website does not display yet. */
export const NOT_SHOWN_ON_SITE =
  "Obecnie nie jest wyświetlane na stronie – zmiany tutaj niczego nie zmienią.";
