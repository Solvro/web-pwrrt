/**
 * Seeds a LOCAL database with a production export.
 *
 * The export is a folder with JSON files fetched from the REST API
 * (`?depth=0&locale=all`), a `media/` folder with the files and
 * `media-manifest.json` (old media id -> local file).
 *
 * Usage:
 *   pnpm seed:local            # seeds an empty local database
 *   pnpm seed:local reset      # wipes content (not users) and seeds again
 *
 * Env:
 *   DATABASE_URI           must point to localhost / 127.0.0.1 (safety check)
 *   SEED_EXPORT_DIR        export folder, default ../db-export
 *   LOCAL_ADMIN_EMAIL      optional: local admin account to create
 *   LOCAL_ADMIN_PASSWORD
 */
import type { MongooseAdapter } from "@payloadcms/db-mongodb";
import fs from "node:fs";
import path from "node:path";
import { getPayload } from "payload";
import type { CollectionSlug, GlobalSlug, Payload } from "payload";

import { isValidPartnerWebsite } from "../src/collections/partners";
import config from "../src/payload.config";

type Json = Record<string, unknown>;
type Localized<T = unknown> = { pl?: T; en?: T } | null | undefined;

interface ManifestEntry {
  id: string;
  local: string;
  status: string;
}

// `payload run` drops "--flags", so the plain word "reset" is accepted too.
const RESET = process.argv.some((argument) =>
  ["reset", "--reset"].includes(argument),
);
const EXPORT_DIR = path.resolve(
  process.cwd(),
  process.env.SEED_EXPORT_DIR ?? "../db-export",
);
const CONCURRENCY = 4;

/** Collections filled by this script, in dependency order. */
const CONTENT_COLLECTIONS = [
  "media",
  "bolids",
  "teamMembers",
  "partners",
  "achievements",
  "news",
] as const satisfies readonly CollectionSlug[];

type ContentSlug = (typeof CONTENT_COLLECTIONS)[number];

const idMaps: Record<ContentSlug, Map<string, string>> = {
  media: new Map(),
  bolids: new Map(),
  teamMembers: new Map(),
  partners: new Map(),
  achievements: new Map(),
  news: new Map(),
};
const warnings: string[] = [];

function readExport(file: string): unknown {
  const fullPath = path.join(EXPORT_DIR, file);
  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}

function readDocuments(slug: ContentSlug): Json[] {
  return (readExport(`${slug}.json`) as { docs: Json[] }).docs;
}

function mapId(slug: ContentSlug, oldId: unknown, context: string) {
  if (typeof oldId !== "string" || oldId === "") {
    return null;
  }
  const newId = idMaps[slug].get(oldId);
  if (newId === undefined) {
    warnings.push(`${context}: brak powiązanego rekordu ${slug}/${oldId}`);
    return null;
  }
  return newId;
}

/** Rewrites ids inside Lexical rich text (upload / relationship nodes). */
function remapRichText(node: unknown, context: string): unknown {
  if (Array.isArray(node)) {
    return node.map((child) => remapRichText(child, context));
  }
  if (node !== null && typeof node === "object") {
    const object = node as Json;
    const result: Json = {};
    for (const [key, value] of Object.entries(object)) {
      result[key] = remapRichText(value, context);
    }
    const relationTo = object.relationTo;
    if (
      typeof relationTo === "string" &&
      relationTo in idMaps &&
      typeof object.value === "string"
    ) {
      result.value = mapId(relationTo as ContentSlug, object.value, context);
    }
    return result;
  }
  return node;
}

function pl<T>(value: Localized<T>): T | undefined {
  return value?.pl;
}

/**
 * Writes English values straight to MongoDB (main document + its versions).
 * Production has partial translations that would not pass Payload's
 * per-locale "required" validation, so the Local API cannot be used here.
 */
async function writeEnglish(
  payload: Payload,
  slug: ContentSlug,
  id: string,
  fields: Record<string, Localized>,
) {
  const set: Json = {};
  for (const [field, value] of Object.entries(fields)) {
    if (value?.en !== undefined && value.en !== null && value.en !== "") {
      set[`${field}.en`] = value.en;
    }
  }
  if (Object.keys(set).length === 0) {
    return false;
  }
  const database = payload.db as unknown as MongooseAdapter;
  await database.collections[slug].updateOne({ _id: id }, { $set: set });
  const versions = database.versions[slug] as
    MongooseAdapter["versions"][string] | undefined;
  if (versions !== undefined) {
    const versionSet = Object.fromEntries(
      Object.entries(set).map(([key, value]) => [`version.${key}`, value]),
    );
    await versions.updateMany({ parent: id }, { $set: versionSet });
  }
  return true;
}

async function inBatches<T>(items: T[], worker: (item: T) => Promise<void>) {
  for (let index = 0; index < items.length; index += CONCURRENCY) {
    await Promise.all(
      items.slice(index, index + CONCURRENCY).map(async (item) => worker(item)),
    );
  }
}

async function create(
  payload: Payload,
  slug: ContentSlug,
  oldId: string,
  data: Json,
  options: { draft?: boolean; filePath?: string } = {},
) {
  const createOptions = {
    collection: slug,
    data,
    locale: "pl",
    draft: options.draft ?? false,
    filePath: options.filePath,
    overrideAccess: true,
    depth: 0,
  };
  // Data comes from JSON, so it is validated by Payload at runtime, not by TS.
  const created = await payload.create(
    createOptions as unknown as Parameters<Payload["create"]>[0],
  );
  idMaps[slug].set(oldId, created.id);
  return created.id;
}

function assertLocalDatabase() {
  const uri = process.env.DATABASE_URI ?? "";
  if (!/mongodb:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\//.test(uri)) {
    throw new Error(
      `Seed działa tylko na lokalnej bazie. DATABASE_URI="${uri.replace(/\/\/[^@]*@/, "//***@")}" nie wskazuje na localhost.`,
    );
  }
  if (!fs.existsSync(EXPORT_DIR)) {
    throw new Error(`Nie znaleziono folderu z eksportem: ${EXPORT_DIR}`);
  }
}

async function resetContent(payload: Payload) {
  const database = payload.db as unknown as MongooseAdapter;
  for (const slug of CONTENT_COLLECTIONS) {
    await database.collections[slug].deleteMany({});
    const versions = database.versions[slug] as
      MongooseAdapter["versions"][string] | undefined;
    await versions?.deleteMany({});
  }
  const mediaCollection = payload.collections.media.config;
  const staticDirectory =
    typeof mediaCollection.upload === "object"
      ? mediaCollection.upload.staticDir
      : undefined;
  if (staticDirectory !== undefined && staticDirectory !== "") {
    fs.rmSync(path.resolve(process.cwd(), staticDirectory), {
      recursive: true,
      force: true,
    });
  }
  console.log("• Wyczyszczono treści (konta użytkowników zostają).");
}

async function seedMedia(payload: Payload) {
  const documents = readDocuments("media");
  const manifest = new Map(
    (readExport("media-manifest.json") as ManifestEntry[]).map((entry) => [
      entry.id,
      entry,
    ]),
  );
  let skipped = 0;
  await inBatches(documents, async (document_) => {
    const oldId = String(document_.id);
    const entry = manifest.get(oldId);
    if (entry?.status !== "ok") {
      skipped += 1;
      warnings.push(
        `media: pominięto ${String(document_.filename)} (brak pliku w eksporcie)`,
      );
      return;
    }
    await create(
      payload,
      "media",
      oldId,
      {},
      {
        filePath: path.join(EXPORT_DIR, entry.local),
      },
    );
  });
  console.log(
    `• media: ${String(idMaps.media.size)} (pominięto ${String(skipped)})`,
  );
}

async function seedBolids(payload: Payload) {
  const documents = readDocuments("bolids").toSorted((a, b) =>
    String(a._order).localeCompare(String(b._order)),
  );
  // Sequential on purpose: keeps the manual order (_order) from production.
  for (const bolid of documents) {
    const context = `bolids/${String(bolid.name)}`;
    const isDraft = bolid._status === "draft";
    const id = await create(
      payload,
      "bolids",
      String(bolid.id),
      {
        name: bolid.name,
        year: bolid.year,
        short_description: pl(bolid.short_description as Localized),
        acceleration: bolid.acceleration,
        mass: bolid.mass,
        power: bolid.power,
        image: mapId("media", bolid.image, context),
        parts: bolid.parts ?? [],
        gallery: ((bolid.gallery as Json[] | undefined) ?? []).map((row) => ({
          ...row,
          image: mapId("media", row.image, context),
        })),
        _status: isDraft ? "draft" : "published",
      },
      { draft: isDraft },
    );
    await writeEnglish(payload, "bolids", id, {
      short_description: bolid.short_description as Localized,
    });
  }
  console.log(`• bolids: ${String(idMaps.bolids.size)}`);
}

async function seedTeamMembers(payload: Payload) {
  const documents = readDocuments("teamMembers");
  await inBatches(documents, async (member) => {
    const context = `teamMembers/${String(member.name)} ${String(member.surname)}`;
    const data: Json = {
      name: member.name,
      surname: member.surname,
      profile: mapId("media", member.profile, context),
      roles: member.roles,
      email: member.email ?? undefined,
      phoneNumber: member.phoneNumber ?? undefined,
    };
    try {
      await create(payload, "teamMembers", String(member.id), data);
    } catch (error) {
      // Retry without e-mail when production data does not pass validation.
      warnings.push(
        `${context}: ${(error as Error).message} – zapisano bez e-maila`,
      );
      await create(payload, "teamMembers", String(member.id), {
        ...data,
        email: undefined,
      });
    }
  });
  console.log(`• teamMembers: ${String(idMaps.teamMembers.size)}`);
}

/**
 * Optional `partner-locations.json` in the export folder:
 * { "<partner name>": { "city": "Wrocław", "coordinates": "51.10790, 17.03850" } }.
 * Production has no locations yet, so they are added from this file.
 */
function readPartnerLocations(): Record<string, Json> {
  const file = path.join(EXPORT_DIR, "partner-locations.json");
  if (!fs.existsSync(file)) {
    return {};
  }
  return readExport("partner-locations.json") as Record<string, Json>;
}

async function seedPartners(payload: Payload) {
  const documents = readDocuments("partners");
  const locations = readPartnerLocations();
  await inBatches(documents, async (partner) => {
    const website = typeof partner.website === "string" ? partner.website : "";
    const validWebsite = isValidPartnerWebsite(website);
    const id = await create(payload, "partners", String(partner.id), {
      name: partner.name,
      logo: mapId("media", partner.logo, `partners/${String(partner.name)}`),
      // Invalid addresses from production would not pass validation:
      // create with a placeholder, then store the original value as it is.
      website: validWebsite ? website : "https://invalid.example",
      type: partner.type,
      location:
        partner.location ??
        locations[typeof partner.name === "string" ? partner.name.trim() : ""],
    });
    if (!validWebsite) {
      const database = payload.db as unknown as MongooseAdapter;
      await database.collections.partners.updateOne(
        { _id: id },
        { $set: { website } },
      );
      console.warn(
        `  ! partners/${String(partner.name)}: błędny adres www "${website}" (D-10)`,
      );
    }
  });
  console.log(`• partners: ${String(idMaps.partners.size)}`);
}

async function seedAchievements(payload: Payload) {
  const documents = readDocuments("achievements");
  for (const achievement of documents) {
    const context = `achievements/${String(achievement.title)}`;
    await create(payload, "achievements", String(achievement.id), {
      title: achievement.title,
      results: achievement.results ?? [],
      backgroundImage: mapId("media", achievement.backgroundImage, context),
      raceLogo: mapId("media", achievement.raceLogo, context),
      bolid: mapId("bolids", achievement.bolid, context),
    });
  }
  console.log(`• achievements: ${String(idMaps.achievements.size)}`);
}

async function seedNews(payload: Payload) {
  // Oldest first, so the admin list keeps a natural creation order.
  const documents = readDocuments("news").toSorted((a, b) =>
    String(a.publishedAt).localeCompare(String(b.publishedAt)),
  );
  let english = 0;
  for (const news of documents) {
    const context = `news/${String(news.slug)}`;
    const content = remapRichText(news.content, context) as Localized;
    // Every news item is published in production (the export may contain a newer draft version).
    const id = await create(payload, "news", String(news.id), {
      heroImage: mapId("media", news.heroImage, context),
      title: pl(news.title as Localized),
      shortDescription: pl(news.shortDescription as Localized),
      tags: news.tags,
      publishedAt: news.publishedAt,
      howLong: news.howLong,
      content: pl(content),
      images: ((news.images as unknown[] | undefined) ?? [])
        .map((image) => mapId("media", image, context))
        .filter((image) => image !== null),
      slug: news.slug,
      _status: "published",
    });
    const hasEnglish = await writeEnglish(payload, "news", id, {
      title: news.title as Localized,
      shortDescription: news.shortDescription as Localized,
      content,
    });
    if (hasEnglish) {
      english += 1;
    }
  }
  console.log(
    `• news: ${String(idMaps.news.size)} (z jakimkolwiek tłumaczeniem EN: ${String(english)})`,
  );
}

function stripSystemFields(data: Json): Json {
  const {
    id: _id,
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    globalType: _globalType,
    ...rest
  } = data;
  return rest;
}

async function seedGlobals(payload: Payload) {
  const globals: Record<string, (data: Json) => Json> = {
    "main-page": (data) => data,
    "footer-section": (data) => data,
    "join-us": (data) => data,
    "team-stats": (data) => data,
    banner: (data) => data,
    departments: (data) => ({
      departments: ((data.departments as Json[] | undefined) ?? []).map(
        (row) => ({
          ...row,
          image: mapId("media", row.image, "global departments"),
        }),
      ),
    }),
    contact: (data) => ({
      ...data,
      people: ((data.people as Json[] | undefined) ?? []).map((row) => ({
        ...row,
        member: mapId("teamMembers", row.member, "global contact"),
      })),
    }),
  };
  for (const [slug, transform] of Object.entries(globals)) {
    const data = transform(
      stripSystemFields(readExport(`${slug}.json`) as Json),
    );
    await payload.updateGlobal({
      slug: slug as GlobalSlug,
      data,
      locale: "pl",
      overrideAccess: true,
    });
  }
  console.log(`• globale: ${String(Object.keys(globals).length)}`);
}

async function ensureLocalAdmin(payload: Payload) {
  const email = process.env.LOCAL_ADMIN_EMAIL;
  const password = process.env.LOCAL_ADMIN_PASSWORD;
  if (!email || !password) {
    console.log(
      "• konto admina: pominięto (brak LOCAL_ADMIN_EMAIL / PASSWORD)",
    );
    return;
  }
  const existing = await payload.count({
    collection: "users",
    where: { email: { equals: email } },
    overrideAccess: true,
  });
  if (existing.totalDocs > 0) {
    console.log(`• konto admina: ${email} już istnieje`);
    return;
  }
  await payload.create({
    collection: "users",
    data: { email, password, name: "Lokalny admin" },
    overrideAccess: true,
  });
  console.log(`• konto admina: utworzono ${email} (hasło w .env)`);
}

async function main() {
  assertLocalDatabase();
  const payload = await getPayload({ config });

  if (RESET) {
    await resetContent(payload);
  } else {
    for (const slug of CONTENT_COLLECTIONS) {
      const { totalDocs } = await payload.count({
        collection: slug,
        overrideAccess: true,
      });
      if (totalDocs > 0) {
        throw new Error(
          `Baza nie jest pusta (${slug}: ${String(totalDocs)}). Uruchom „pnpm seed:local reset”, żeby wczytać dane od nowa.`,
        );
      }
    }
  }

  console.log(`Wczytuję eksport z ${EXPORT_DIR}`);
  await seedMedia(payload);
  await seedBolids(payload);
  await seedTeamMembers(payload);
  await seedPartners(payload);
  await seedAchievements(payload);
  await seedNews(payload);
  await seedGlobals(payload);
  await ensureLocalAdmin(payload);

  if (warnings.length > 0) {
    console.log(`\nOstrzeżenia (${String(warnings.length)}):`);
    for (const warning of warnings) {
      console.log(`  - ${warning}`);
    }
  }
  console.log("\nGotowe.");
}

// CLI script: exit explicitly, Payload keeps the database connection open.
try {
  await main();
  // eslint-disable-next-line unicorn/no-process-exit
  process.exit(0);
} catch (error) {
  console.error("\nSeed przerwany:", (error as Error).message);
  // eslint-disable-next-line unicorn/no-process-exit
  process.exit(1);
}
