export interface LatLng {
  lat: number;
  lng: number;
}

const NUMBER_PATTERN = /^-?\d{1,3}(?:\.\d+)?$/;

/**
 * Parses "latitude, longitude" – e.g. "51.10789, 17.03854", the format Google
 * Maps copies after a right click. Returns null for anything else.
 */
export function parseCoordinates(value: unknown): LatLng | null {
  if (typeof value !== "string") {
    return null;
  }
  const parts = value.trim().split(/[\s,;]+/);
  if (parts.length !== 2 || !parts.every((part) => NUMBER_PATTERN.test(part))) {
    return null;
  }
  const [lat, lng] = parts.map(Number);
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return null;
  }
  return { lat, lng };
}

export function formatCoordinates({ lat, lng }: LatLng): string {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Great-circle distance in kilometres. */
export function distanceKm(a: LatLng, b: LatLng): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) *
      Math.cos(toRadians(b.lat)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}
