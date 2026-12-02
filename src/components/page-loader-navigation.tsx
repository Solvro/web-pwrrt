"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Functions left by the loading screen's inline script (page-loader-script.ts). */
interface PageLoaderApi {
  /** Main tab of a path: /pl/about/… → "about", /pl → "" (home). */
  section: (path: string) => string;
  /** Shows the screen and starts drawing. */
  show: (path: string) => void;
  /** The new page is ready: the screen finishes drawing and fades out. */
  ready: () => void;
}

declare global {
  interface Window {
    __plLoader?: PageLoaderApi;
  }
}

/**
 * Shows the loading screen on client-side navigation to another main tab (home, bolid, about, joinus,
 * partners, contact…). The screen appears right after the click and leaves once the new page has rendered
 * (the router's pathname changed). Navigation within one tab (e.g. /bolid → /bolid/rt17e, #anchors) and
 * a language switch show nothing.
 */
export function PageLoaderNavigation() {
  const pathname = usePathname();
  const renderedPath = useRef(pathname);

  useEffect(() => {
    if (renderedPath.current === pathname) {
      return;
    }
    renderedPath.current = pathname;
    window.__plLoader?.ready();
  }, [pathname]);

  useEffect(() => {
    const showIfOtherSection = (targetPath: string, currentPath: string) => {
      const loader = window.__plLoader;
      if (
        loader !== undefined &&
        loader.section(targetPath) !== loader.section(currentPath)
      ) {
        loader.show(targetPath);
      }
    };

    // Capture phase on window, i.e. before the click reaches React. Later can be too late: the ☰ menu
    // calls stopPropagation (so a click on a link does not close it through the backdrop), and the click
    // never bubbles back up to window. New tab, Ctrl/Cmd+click, downloads, other sites – no screen.
    // A plain link without the router reloads the page; the inline script shows the screen there.
    const onClick = (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const link =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (
        !(link instanceof HTMLAnchorElement) ||
        (link.target !== "" && link.target !== "_self") ||
        link.hasAttribute("download")
      ) {
        return;
      }
      const url = new URL(link.href);
      if (url.origin === window.location.origin) {
        showIfOtherSection(url.pathname, window.location.pathname);
      }
    };

    // Back / Forward: the URL has already changed, so compare with the last rendered page.
    const onPopState = () => {
      showIfOtherSection(window.location.pathname, renderedPath.current);
    };

    window.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  return null;
}
