import {
  FixedToolbarFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical";
import type { GlobalConfig } from "payload";

import { ADMIN_GROUPS } from "../collections/admin-groups";

/** The site's one privacy policy (with cookies and GDPR), at /privacy and linked in the footer. */
const PrivacyPolicy: GlobalConfig = {
  slug: "privacy-policy",
  label: "Polityka prywatności",
  access: { read: () => true },
  admin: {
    group: ADMIN_GROUPS.settings,
    description:
      "Treść strony /privacy: jedna polityka prywatności, razem z plikami cookies i RODO. Dopóki jest pusta, strony nie ma, a w stopce i w okienku o cookies nie ma do niej linku. Wersję angielską wpisz po przełączeniu języka (bez niej angielska strona pokazuje polską).",
  },
  fields: [
    {
      type: "richText",
      name: "content",
      label: "Treść",
      localized: true,
      editor: lexicalEditor({
        // the toolbar always shown, as in news, so headings and lists are at hand
        features: ({ defaultFeatures }) => [
          ...defaultFeatures,
          FixedToolbarFeature(),
        ],
      }),
      admin: {
        description:
          "Co powinno się w niej znaleźć: kto jest administratorem danych i jak się z nim skontaktować; jakie dane zbiera strona i po co (formularze kontaktu i partnerski, statystyki Google Analytics, ochrona formularzy Google reCAPTCHA, imiona, zdjęcia i kontakty członków zespołu na stronie) i na jakiej podstawie; komu dane są przekazywane (Google, hosting); jak długo są przechowywane; prawa osób, których dane dotyczą (dostęp, sprostowanie, usunięcie, sprzeciw, skarga do Prezesa UODO); jakie pliki cookies zapisuje strona i jak zmienić zgodę („Ustawienia cookies” w stopce).",
      },
    },
  ],
};

export default PrivacyPolicy;
