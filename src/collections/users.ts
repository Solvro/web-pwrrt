import type { CollectionConfig } from "payload";

import { ADMIN_GROUPS } from "./admin-groups";

export const Users: CollectionConfig = {
  slug: "users",
  labels: {
    singular: "Użytkownik panelu",
    plural: "Użytkownicy panelu",
  },
  admin: {
    group: ADMIN_GROUPS.admin,
    description:
      "Konta osób, które mogą logować się do tego panelu. Usuń konto, gdy ktoś odchodzi z zespołu.",
    useAsTitle: "email",
    defaultColumns: ["name", "email", "updatedAt"],
  },
  auth: true,
  fields: [
    // E-mail and password are added by Payload (auth: true).
    {
      name: "name",
      label: "Imię i nazwisko",
      type: "text",
      required: true,
    },
  ],
};
