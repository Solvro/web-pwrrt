import config from "@payload-config";
import { getPayload } from "payload";
import { cache } from "react";
import "server-only";

import type { Partner } from "@/payload-types";

export type PartnersByType = Record<Partner["type"], Partner[]>;

/** All partners grouped by tier, alphabetically. One database query, cached per request. */
export const getPartnersByType = cache(async (): Promise<PartnersByType> => {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "partners",
    sort: "name",
    limit: 1000,
  });

  const grouped: PartnersByType = {
    strategic: [],
    platinum: [],
    gold: [],
    silver: [],
    bronze: [],
  };
  for (const partner of result.docs) {
    grouped[partner.type].push(partner);
  }
  return grouped;
});
