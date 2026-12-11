import type { MongooseAdapter } from "@payloadcms/db-mongodb";
import type { CollectionSlug, Payload } from "payload";

import {
  backfillTeamMemberFullNames,
  fixTeamMemberRoleTypos,
} from "@/collections/team-members";

import {
  PARTNER_LOCATIONS,
  PARTNER_LOCATION_CORRECTIONS,
} from "./partner-locations";

/**
 * Collections whose database indexes changed in the config (e.g. a field became
 * `unique`). MongoDB does not replace an existing index with different options
 * by itself, so they are synced on start.
 */
const COLLECTIONS_WITH_CHANGED_INDEXES: CollectionSlug[] = ["news", "bolids"];

async function syncIndexes(payload: Payload) {
  const database = payload.db as unknown as MongooseAdapter;
  for (const slug of COLLECTIONS_WITH_CHANGED_INDEXES) {
    try {
      const dropped = await database.collections[slug].syncIndexes();
      if (dropped.length > 0) {
        payload.logger.info(
          `Indexes of "${slug}" updated (replaced: ${dropped.join(", ")})`,
        );
      }
    } catch (error) {
      // E.g. two news with the same slug – the site keeps working, but the
      // duplicate has to be fixed in the admin panel before the index is created.
      payload.logger.warn(
        { err: error },
        `Could not update indexes of "${slug}" – check for duplicate values`,
      );
    }
  }
}

/**
 * Fills in the globe point of partners that have none yet (see `PARTNER_LOCATIONS`). A location set in
 * the admin panel is never overwritten. Written straight to the database, because some production
 * partners have website addresses that would not pass the panel's validation.
 */
async function backfillPartnerLocations(payload: Payload) {
  const database = payload.db as unknown as MongooseAdapter;
  const partners = database.collections.partners;
  try {
    const withoutLocation = await partners
      .find(
        {
          $or: [
            { "location.coordinates": { $exists: false } },
            { "location.coordinates": null },
            { "location.coordinates": "" },
          ],
        },
        { _id: 1, name: 1 },
      )
      .lean<{ _id: unknown; name?: unknown }[]>();
    let filled = 0;
    for (const partner of withoutLocation) {
      const name = typeof partner.name === "string" ? partner.name.trim() : "";
      const location = Object.hasOwn(PARTNER_LOCATIONS, name)
        ? PARTNER_LOCATIONS[name]
        : undefined;
      if (location !== undefined) {
        await partners.updateOne({ _id: partner._id }, { $set: { location } });
        filled += 1;
      }
    }
    if (filled > 0) {
      payload.logger.info(
        `Globe locations added to ${String(filled)} partners`,
      );
    }

    // Wrong automatic locations, replaced only while they are unchanged.
    for (const [name, { from }] of Object.entries(
      PARTNER_LOCATION_CORRECTIONS,
    )) {
      const result = await partners.updateMany(
        {
          name,
          "location.city": from.city,
          "location.coordinates": from.coordinates,
        },
        { $set: { location: PARTNER_LOCATIONS[name] } },
      );
      if (result.modifiedCount > 0) {
        payload.logger.info(`Globe location of "${name}" corrected`);
      }
    }
  } catch (error) {
    // The site works without globe points, so a failure here must not stop the start.
    payload.logger.warn(
      { err: error },
      "Could not add partner globe locations",
    );
  }
}

/** Small, safe data fixes run every time the app starts (each one is idempotent). */
export async function onPayloadInit(payload: Payload) {
  await backfillTeamMemberFullNames(payload);
  await fixTeamMemberRoleTypos(payload);
  await syncIndexes(payload);
  await backfillPartnerLocations(payload);
}
