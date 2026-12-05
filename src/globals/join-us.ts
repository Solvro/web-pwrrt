import type { GlobalConfig } from "payload";

import { ADMIN_GROUPS } from "../collections/admin-groups";

const JoinUs: GlobalConfig = {
  slug: "join-us",
  label: "Rekrutacja",
  access: {
    read: () => true,
  },
  admin: {
    group: ADMIN_GROUPS.settings,
    description:
      "Licznik, pasek odliczania i przycisk na stronie Rekrutacja (/joinus). Gdy rekrutacja jest otwarta, licznik odlicza do jej końca; gdy nie – do startu następnej.",
  },
  fields: [
    {
      name: "isEnabled",
      type: "checkbox",
      label: "Rekrutacja jest teraz otwarta",
      defaultValue: false,
      admin: {
        description: "Zaznaczone = widać przycisk z linkiem do formularza.",
      },
    },
    {
      name: "time",
      type: "date",
      label: "Data i godzina dla licznika",
      defaultValue: "2025-10-30T23:59:00",
      required: true,
      admin: {
        date: {
          pickerAppearance: "dayAndTime",
          displayFormat: "dd.MM.yyyy HH:mm",
        },
        description:
          "Rekrutacja otwarta → koniec rekrutacji. Zamknięta → start następnej.",
      },
    },
    // DRAFT (December 2026): start of the countdown bar on the redesigned /joinus page.
    {
      name: "countdownFrom",
      type: "date",
      label: "Początek paska odliczania",
      admin: {
        date: {
          pickerAppearance: "dayAndTime",
          displayFormat: "dd.MM.yyyy HH:mm",
        },
        description:
          "Od tej chwili pasek pod licznikiem zaczyna się zapełniać; pełny jest w chwili z pola „Data i godzina dla licznika”. Puste = 30 dni przed tą datą.",
      },
    },
    {
      name: "formLink",
      type: "text",
      label: "Link do formularza rekrutacyjnego",
      required: true,
      admin: {
        placeholder: "https://forms.gle/…",
        description:
          "Pełny adres formularza (np. Google Forms), otwierany przyciskiem „Aplikuj”.",
      },
    },
  ],
};

export default JoinUs;
