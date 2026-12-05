import type { Partner } from "@/payload-types";

import { distanceKm, parseCoordinates } from "./geo";
import type { LatLng } from "./geo";

/** PWR Racing Team workshop – the "home" point of the globe. */
export const TEAM_LOCATION: LatLng = { lat: 51.1079, lng: 17.0385 };

/**
 * Towns closer than this form one point on the zoomed-out globe ("Wrocław i
 * okolice"). Zoomed in, every town gets its own point.
 */
const CLUSTER_RADIUS_KM = 35;

const TIER_ORDER: Partner["type"][] = [
  "strategic",
  "platinum",
  "gold",
  "silver",
  "bronze",
];

export interface GlobePartner {
  id: string;
  name: string;
}

/** One town, or a group of nearby towns, with its partners. */
export interface GlobePlace extends LatLng {
  id: string;
  /** Town shown in the label (the main town of a group). */
  city: string;
  /** True for a group of towns ("Wrocław i okolice"). */
  withSurroundings: boolean;
  isHome: boolean;
  partners: GlobePartner[];
}

export interface GlobeCluster extends GlobePlace {
  /** Towns of a group, shown as separate points when zoomed in. Empty for a single town. */
  towns: GlobePlace[];
}

export interface PartnerGlobeData {
  clusters: GlobeCluster[];
  /** Number of distinct towns with at least one partner. */
  placeCount: number;
}

/**
 * Editors sort partners by prefixing names ("0_MiBM", "z_Ministerstwo").
 * Strips such prefixes for display.
 */
export function partnerDisplayName(name: string): string {
  return name
    .trim()
    .replace(/^(?:\d+[\s_]+|z_)/, "")
    .replaceAll("_", " ");
}

interface Town extends LatLng {
  key: string;
  city: string;
  partners: Partner[];
}

/** Partners grouped by town name; the point is the average of their coordinates. */
function groupByTown(partners: Partner[]): Town[] {
  const towns = new Map<string, Town & { sumLat: number; sumLng: number }>();
  for (const partner of partners) {
    const coordinates = parseCoordinates(partner.location?.coordinates);
    const city = partner.location?.city?.trim();
    if (coordinates === null || city === undefined || city === "") {
      continue;
    }
    const key = city.toLocaleLowerCase("pl");
    const town = towns.get(key) ?? {
      key,
      city,
      lat: 0,
      lng: 0,
      sumLat: 0,
      sumLng: 0,
      partners: [],
    };
    town.partners.push(partner);
    town.sumLat += coordinates.lat;
    town.sumLng += coordinates.lng;
    towns.set(key, town);
  }
  return [...towns.values()].map(({ sumLat, sumLng, ...town }) => ({
    ...town,
    lat: sumLat / town.partners.length,
    lng: sumLng / town.partners.length,
  }));
}

const byTierThenName = (a: Partner, b: Partner) =>
  TIER_ORDER.indexOf(a.type) - TIER_ORDER.indexOf(b.type) ||
  partnerDisplayName(a.name).localeCompare(partnerDisplayName(b.name), "pl");

const toGlobePartners = (partners: Partner[]): GlobePartner[] =>
  partners.toSorted(byTierThenName).map((partner) => ({
    id: partner.id,
    name: partnerDisplayName(partner.name),
  }));

/**
 * The town that names a group: the one nearest to the group's centre, so
 * "Poznań i okolice" wins over a suburb with more partners.
 */
function mainTown(towns: Town[]): Town {
  const count = towns.reduce((sum, town) => sum + town.partners.length, 0);
  const centre = {
    lat: towns.reduce((sum, t) => sum + t.lat * t.partners.length, 0) / count,
    lng: towns.reduce((sum, t) => sum + t.lng * t.partners.length, 0) / count,
  };
  return towns.reduce((best, town) =>
    distanceKm(town, centre) < distanceKm(best, centre) ? town : best,
  );
}

/** Groups partners with a location into points for the globe. */
export function buildPartnerGlobe(partners: Partner[]): PartnerGlobeData {
  const towns = groupByTown(partners).toSorted(
    (a, b) => b.partners.length - a.partners.length,
  );

  const groups: Town[][] = [];
  for (const town of towns) {
    const group = groups.find(
      (candidate) => distanceKm(candidate[0], town) <= CLUSTER_RADIUS_KM,
    );
    if (group === undefined) {
      groups.push([town]);
    } else {
      group.push(town);
    }
  }

  // The workshop is the town nearest to it (and so its group).
  let nearestTown: Town | undefined;
  for (const town of towns) {
    if (
      nearestTown === undefined ||
      distanceKm(town, TEAM_LOCATION) < distanceKm(nearestTown, TEAM_LOCATION)
    ) {
      nearestTown = town;
    }
  }
  const homeTown =
    nearestTown !== undefined &&
    distanceKm(nearestTown, TEAM_LOCATION) <= CLUSTER_RADIUS_KM
      ? nearestTown
      : undefined;

  const clusters = groups.map((group): GlobeCluster => {
    const main = mainTown(group);
    const isHome = homeTown !== undefined && group.includes(homeTown);
    const townPlaces =
      group.length > 1
        ? group.map((town): GlobePlace => ({
            id: `town:${town.key}`,
            lat: town.lat,
            lng: town.lng,
            city: town.city,
            withSurroundings: false,
            isHome: town === homeTown,
            partners: toGlobePartners(town.partners),
          }))
        : [];
    return {
      id: main.key,
      lat: main.lat,
      lng: main.lng,
      city: main.city,
      withSurroundings: group.length > 1,
      isHome,
      partners: toGlobePartners(group.flatMap((town) => town.partners)),
      towns: townPlaces,
    };
  });

  return {
    placeCount: towns.length,
    clusters: clusters.toSorted(
      (a, b) => b.partners.length - a.partners.length,
    ),
  };
}
