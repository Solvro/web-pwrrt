import { useSyncExternalStore } from "react";

/**
 * The visitor's answer about analytics cookies (Google Analytics), kept in this browser. Nothing from
 * Google Analytics loads until it is "granted"; the footer's "Cookie settings" opens the question again.
 */
export type ConsentChoice = "granted" | "denied";

const STORAGE_KEY = "pwrrt-cookie-consent";
const EVENT = "pwrrt-cookie-consent-change";

let settingsOpen = false;

function readChoice(): ConsentChoice | "unset" {
  try {
    const value = globalThis.localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : "unset";
  } catch {
    // storage blocked: ask again on every page
    return "unset";
  }
}

function notify() {
  globalThis.dispatchEvent(new Event(EVENT));
}

export function setConsent(choice: ConsentChoice) {
  try {
    globalThis.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // storage blocked: the answer holds until the page is left
  }
  settingsOpen = false;
  notify();
}

/** Shows the question again, with the current answer (the footer's "Cookie settings"). */
export function openCookieSettings() {
  settingsOpen = true;
  notify();
}

function subscribe(callback: () => void) {
  globalThis.addEventListener(EVENT, callback);
  // an answer given in another tab
  globalThis.addEventListener("storage", callback);
  return () => {
    globalThis.removeEventListener(EVENT, callback);
    globalThis.removeEventListener("storage", callback);
  };
}

/** The stored answer; "unknown" on the server and before hydration, so nothing shows or loads there. */
export function useConsent(): ConsentChoice | "unset" | "unknown" {
  return useSyncExternalStore(subscribe, readChoice, () => "unknown");
}

export function useCookieSettingsOpen(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => settingsOpen,
    () => false,
  );
}
