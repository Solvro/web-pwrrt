import { PageLoaderNavigation } from "./page-loader-navigation";
import { PAGE_LOADER_HTML } from "./page-loader-script";

/**
 * Loading screen: the car logo is drawn like a single pen stroke, with a line across the whole screen.
 *
 * The server renders the markup hidden (display: none). It contains a plain inline script that the browser
 * runs while parsing the HTML, before the app's JavaScript starts; the script shows and animates the screen.
 * When React inserts this markup itself (e.g. after a language switch), the inline script does not run and
 * the screen stays hidden; without JavaScript there is no screen at all. At the end the screen is hidden,
 * not removed, so the same element can be shown again.
 *
 * When it shows: on every change of the main tab (home, bolid, about, joinus, partners, contact, news…).
 * - Full page load: on the first visit in a browser tab, or when arriving from another tab; it leaves after
 *   the `load` event. Reloading the same tab shows nothing.
 * - Client-side navigation (PageLoaderNavigation): right after a click on a link to another tab, or on
 *   Back/Forward; it leaves once the new page has rendered, but the drawing takes at least 0.7 s.
 * - Never for sub-pages of the same tab, in-page anchors or a language switch. A 6 s safety timeout
 *   always removes it.
 */
export function PageLoader() {
  return (
    <>
      <div
        id="pl-loader"
        className="pl-loader"
        aria-hidden="true"
        style={{ display: "none" }}
        // the inline script changes the style and content before hydration on purpose
        suppressHydrationWarning
        // eslint-disable-next-line react/no-danger -- static SVG and script, no user data
        dangerouslySetInnerHTML={{ __html: PAGE_LOADER_HTML }}
      />
      <PageLoaderNavigation />
    </>
  );
}
