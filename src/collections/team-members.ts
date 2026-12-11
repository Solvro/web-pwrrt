import type { MongooseAdapter } from "@payloadcms/db-mongodb";
import type { CollectionConfig, Payload } from "payload";

import { ADMIN_GROUPS } from "./admin-groups";

export const TeamMembers: CollectionConfig = {
  slug: "teamMembers",
  labels: {
    singular: "Członek zespołu",
    plural: "Członkowie zespołu",
  },
  admin: {
    group: ADMIN_GROUPS.team,
    description:
      "Osoby pokazywane na stronach bolidów (sekcja zespołu) i na stronie kontaktu. Jedna osoba = jeden wpis; kolejne sezony dodawaj jako nowe role, nie jako nową osobę.",
    useAsTitle: "fullName",
    defaultColumns: ["fullName", "email", "roles"],
    listSearchableFields: ["fullName", "name", "surname", "email"],
  },
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (typeof data.name === "string") {
          data.name = data.name.trim();
        }
        if (typeof data.surname === "string") {
          data.surname = data.surname.trim();
        }
        if (data.name && data.surname) {
          data.fullName = `${data.name} ${data.surname}`;
        }
        return data;
      },
    ],
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "name",
          label: "Imię",
          type: "text",
          required: true,
          admin: { placeholder: "Jan" },
        },
        {
          name: "surname",
          label: "Nazwisko",
          type: "text",
          required: true,
          admin: { placeholder: "Kowalski" },
        },
      ],
    },
    {
      name: "fullName",
      label: "Imię i nazwisko",
      type: "text",
      index: true,
      admin: {
        hidden: true,
      },
    },
    {
      name: "profile",
      label: "Zdjęcie profilowe",
      type: "upload",
      required: false,
      relationTo: "media",
      admin: {
        description:
          "Kwadratowe zdjęcie twarzy. Bez zdjęcia pokazuje się zastępcza grafika.",
      },
    },
    {
      name: "roles",
      label: "Role w kolejnych bolidach",
      labels: { singular: "Rola", plural: "Role" },
      type: "array",
      required: true,
      admin: {
        description:
          "Jedna pozycja na każdy bolid, przy którym osoba pracowała. Pierwsza rola na liście jest pokazywana jako aktualna.",
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "role",
              label: "Rola",
              type: "text",
              required: true,
              admin: { placeholder: "team leader" },
            },
            {
              name: "department",
              label: "Dział",
              type: "text",
              required: true,
              admin: {
                placeholder: "mechanical",
                description:
                  "Wpisuj tak samo jak u innych osób z działu (także wielkość liter), inaczej dział pokaże się na stronie dwa razy.",
              },
            },
            {
              name: "bolidName",
              label: "Bolid",
              type: "text",
              required: true,
              admin: {
                placeholder: "RT14e",
                description:
                  "Nazwa dokładnie jak w kolekcji Bolidy, np. RT16e.",
              },
            },
          ],
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "email",
          label: "E-mail",
          type: "email",
          required: false,
          admin: {
            placeholder: "jan.kowalski@example.com",
            description: "Widoczny publicznie na stronie bolidu i kontaktu.",
          },
        },
        {
          name: "phoneNumber",
          label: "Telefon",
          type: "text",
          required: false,
          admin: {
            placeholder: "+48123456789",
            description: "Widoczny publicznie. Format: +48 i 9 cyfr.",
          },
        },
      ],
    },
  ],
};

/**
 * Fills in `fullName` for members created outside the admin panel
 * (e.g. imported), so they have a readable name and can be searched.
 * Safe to run on every start: it only touches members without a name.
 */
export async function backfillTeamMemberFullNames(payload: Payload) {
  const database = payload.db as unknown as MongooseAdapter;
  const result = await database.collections.teamMembers.collection.updateMany(
    {
      $or: [
        { fullName: { $exists: false } },
        { fullName: null },
        { fullName: "" },
      ],
    },
    [
      {
        $set: {
          fullName: {
            $trim: {
              input: {
                $concat: [
                  { $trim: { input: { $ifNull: ["$name", ""] } } },
                  " ",
                  { $trim: { input: { $ifNull: ["$surname", ""] } } },
                ],
              },
            },
          },
        },
      },
    ],
  );
  if (result.modifiedCount > 0) {
    payload.logger.info(
      `Team members: filled in fullName for ${String(result.modifiedCount)} people`,
    );
  }
}

/** Misspellings in role names, fixed on start: [wrong, right], matched with this exact letter case. */
const ROLE_TYPOS: [string, string][] = [
  ["Autonomus", "Autonomous"],
  ["autonomus", "autonomous"],
  ["AUTONOMUS", "AUTONOMOUS"],
];

/**
 * Corrects the misspellings above in every role name (e.g. "Autonomus Steering Design Engineer"),
 * written straight to the database like the full names above. Idempotent: once fixed, nothing matches.
 */
export async function fixTeamMemberRoleTypos(payload: Payload) {
  const database = payload.db as unknown as MongooseAdapter;
  const fixedRole = ROLE_TYPOS.reduce<unknown>(
    (input, [find, replacement]) => ({
      $replaceAll: { input, find, replacement },
    }),
    "$$entry.role",
  );
  const result = await database.collections.teamMembers.collection.updateMany(
    {
      "roles.role": {
        $regex: ROLE_TYPOS.map(([find]) => find).join("|"),
      },
    },
    [
      {
        $set: {
          roles: {
            $map: {
              input: "$roles",
              as: "entry",
              in: { $mergeObjects: ["$$entry", { role: fixedRole }] },
            },
          },
        },
      },
    ],
  );
  if (result.modifiedCount > 0) {
    payload.logger.info(
      `Team members: fixed misspelled roles of ${String(result.modifiedCount)} people`,
    );
  }
}
