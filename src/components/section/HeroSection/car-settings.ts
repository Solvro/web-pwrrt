"use client";

import { useSyncExternalStore } from "react";

import type { HeroLayout } from "@/components/draft/draft-variant";

/**
 * How the hero car is drawn: the defaults used on the site and, only on the local site, the changes made in
 * the "Bolid" panel (kept in this browser's localStorage, so they survive a reload). To keep a change for good,
 * copy the settings from the panel and put them in the defaults below.
 */

export type Motion = "rotate" | "sway" | "still";
export type Ground = "rings" | "line" | "none";

export interface LineSettings {
  /** Line colour (design system: crimson #AF1D29). */
  color: string;
  /** Only edges where the two faces meet at this many degrees or more (the site's file has none under 40). */
  minAngle: number;
  /** Brightness of the lines in front of the body. */
  front: number;
  /** Brightness of the lines behind the body. */
  back: number;
  /** Brightness of the body's outline. */
  rim: number;
  /** Overlapping lines add up (dense places brighter) instead of covering each other. */
  additive: boolean;
  /** How long drawing the car from the left takes, in seconds. */
  drawSeconds: number;
}

export interface Shot {
  /** Camera angle around the car in degrees: 0 = from the right side, 90 = from the front. */
  azimuth: number;
  /** Camera angle above the ground in degrees. */
  elevation: number;
  /** Distance as a multiple of what fits the whole car on screen (less = closer, the car is cropped). */
  fit: number;
  /** Field of view in degrees: less = flatter, like a drawing; more = stronger perspective. */
  fov: number;
  /** Fit the car's length to the screen width (side drawing) instead of a sphere around the whole car. */
  fitLength: boolean;
  /** Move the car on screen, as a fraction of the canvas: + right, + down (desktop / phone). */
  shift: { desktop: [number, number]; phone: [number, number] };
  /** On top of the shift, in pixels (desktop only): + right, + down. */
  nudge: [number, number];
  motion: Motion;
  /** Turning speed in degrees per second (motion "rotate"). */
  spin: number;
  ground: Ground;
}

// set in the panel on 2026-12-03 (layout 2): fewer, brighter lines, hardly any behind the body, no adding up
export const LINE_DEFAULTS: LineSettings = {
  color: "#af1d29",
  minAngle: 77,
  front: 1,
  back: 0.05,
  rim: 0.4,
  additive: false,
  drawSeconds: 2.5,
};

export const SHOTS: Record<HeroLayout, Shot> = {
  prawo: {
    azimuth: 39.6,
    elevation: 14.1,
    fit: 0.8,
    fov: 28,
    fitLength: false,
    shift: { desktop: [0.25, 0.05], phone: [0, 0.2] },
    nudge: [0, 0],
    motion: "rotate",
    spin: 3.6,
    ground: "rings",
  },
  // set in the panel on 2026-12-03: more from the front, flatter perspective, swaying instead of turning
  srodek: {
    azimuth: 71,
    elevation: 12.5,
    fit: 0.86,
    fov: 24,
    fitLength: false,
    shift: { desktop: [0, 0.2], phone: [0, 0.2] },
    nudge: [0, -45],
    motion: "sway",
    spin: 3.6,
    ground: "rings",
  },
  bok: {
    azimuth: 0,
    elevation: 4.6,
    fit: 1,
    fov: 28,
    fitLength: true,
    shift: { desktop: [0, 0.1], phone: [0, 0.22] },
    nudge: [0, 0],
    motion: "still",
    spin: 3.6,
    ground: "line",
  },
  blisko: {
    azimuth: 52.4,
    elevation: 11,
    fit: 0.62,
    fov: 28,
    fitLength: false,
    shift: { desktop: [0.3, -0.04], phone: [0, 0.18] },
    nudge: [0, 0],
    motion: "sway",
    spin: 3.6,
    ground: "rings",
  },
};

export interface CarTuning {
  lines: Partial<LineSettings>;
  shots: Partial<Record<HeroLayout, Partial<Shot>>>;
}

const EMPTY: CarTuning = { lines: {}, shots: {} };
const STORAGE_KEY = "pwrrt-car-tuning";
const CHANGE = "pwrrt-car-tuning";
const REPLAY = "pwrrt-car-replay";

let tuning: CarTuning | undefined;

/** The panel's changes; always none outside the local site. */
export function currentTuning(): CarTuning {
  if (process.env.NODE_ENV !== "development" || typeof window === "undefined") {
    return EMPTY;
  }
  if (tuning === undefined) {
    tuning = EMPTY;
    try {
      const saved = globalThis.localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        tuning = { ...EMPTY, ...(JSON.parse(saved) as Partial<CarTuning>) };
      }
    } catch {
      // nothing saved or no storage: the defaults
    }
  }
  return tuning;
}

function save(next: CarTuning) {
  tuning = next;
  try {
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // no storage: the change lasts until a reload
  }
  globalThis.dispatchEvent(new Event(CHANGE));
}

export function lineSettings(from: CarTuning = currentTuning()): LineSettings {
  return { ...LINE_DEFAULTS, ...from.lines };
}

export function shotSettings(
  layout: HeroLayout,
  from: CarTuning = currentTuning(),
): Shot {
  return { ...SHOTS[layout], ...from.shots[layout] };
}

export function setLineSettings(change: Partial<LineSettings>) {
  const now = currentTuning();
  save({ ...now, lines: { ...now.lines, ...change } });
}

export function setShotSettings(layout: HeroLayout, change: Partial<Shot>) {
  const now = currentTuning();
  save({
    ...now,
    shots: { ...now.shots, [layout]: { ...now.shots[layout], ...change } },
  });
}

export function resetCarTuning() {
  save(EMPTY);
}

/** Draw the car again from the left. */
export function replayCar() {
  globalThis.dispatchEvent(new Event(REPLAY));
}

export function onCarTuning(callback: () => void) {
  globalThis.addEventListener(CHANGE, callback);
  return () => {
    globalThis.removeEventListener(CHANGE, callback);
  };
}

export function onCarReplay(callback: () => void) {
  globalThis.addEventListener(REPLAY, callback);
  return () => {
    globalThis.removeEventListener(REPLAY, callback);
  };
}

export function useCarTuning(): CarTuning {
  return useSyncExternalStore(onCarTuning, currentTuning, () => EMPTY);
}
