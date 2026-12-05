"use client";

import { useSyncExternalStore } from "react";

/**
 * DRAFT of the new landing page (December 2026): which hero layout and page background to show.
 * Kept in the URL (?uklad=…&tlo=…) so two variants can be compared side by side and a link to one can be
 * sent around. Changing it rewrites the URL without a navigation, so the loading screen stays away.
 */
export const HERO_LAYOUTS = {
  prawo: "Model z prawej",
  srodek: "Tytuł nad modelem",
  bok: "Rysunek z boku",
  blisko: "Zbliżenie",
} as const;
export type HeroLayout = keyof typeof HERO_LAYOUTS;

export const BACKGROUNDS = {
  warstwice: "Warstwice",
  konstrukcja: "Linie konstrukcyjne",
  skosy: "Skosy 45°",
  brak: "Bez linii",
} as const;
export type Background = keyof typeof BACKGROUNDS;

export interface DraftVariant {
  layout: HeroLayout;
  background: Background;
}

// chosen on 2026-12-03: title over the model + construction lines
const DEFAULT: DraftVariant = {
  layout: "srodek",
  background: "konstrukcja",
};
const EVENT = "pwrrt-draft-variant";

function read(): DraftVariant {
  const parameters = new URLSearchParams(globalThis.location.search);
  const layout = parameters.get("uklad");
  const background = parameters.get("tlo");
  return {
    layout:
      layout !== null && layout in HERO_LAYOUTS
        ? (layout as HeroLayout)
        : DEFAULT.layout,
    background:
      background !== null && background in BACKGROUNDS
        ? (background as Background)
        : DEFAULT.background,
  };
}

let cached: DraftVariant | undefined;
let cachedSearch = "";
function snapshot(): DraftVariant {
  const search = globalThis.location.search;
  if (cached === undefined || search !== cachedSearch) {
    const next = read();
    cached =
      cached?.layout === next.layout && cached.background === next.background
        ? cached
        : next;
    cachedSearch = search;
  }
  return cached;
}

function subscribe(callback: () => void) {
  globalThis.addEventListener(EVENT, callback);
  globalThis.addEventListener("popstate", callback);
  return () => {
    globalThis.removeEventListener(EVENT, callback);
    globalThis.removeEventListener("popstate", callback);
  };
}

export function useDraftVariant(): DraftVariant {
  return useSyncExternalStore(subscribe, snapshot, () => DEFAULT);
}

export function setDraftVariant(change: Partial<DraftVariant>) {
  const url = new URL(globalThis.location.href);
  if (change.layout !== undefined) {
    url.searchParams.set("uklad", change.layout);
  }
  if (change.background !== undefined) {
    url.searchParams.set("tlo", change.background);
  }
  globalThis.history.replaceState(globalThis.history.state, "", url);
  globalThis.dispatchEvent(new Event(EVENT));
}
