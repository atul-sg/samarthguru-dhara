/**
 * Hindi lives at /hi/<same path>/. English keeps its addresses, so nothing changes for Google.
 * Pages missing from this list (articles, privacy policy, terms) are English only: Hindi pages
 * link to the English version of them.
 */
export type Lang = "en" | "hi";

const HINDI_PAGES = new Set([
  "/",
  "/about-us/",
  "/ashrams/",
  "/books-catalog/",
  "/calendar/",
  "/centres/",
  "/contact/",
  "/donate/",
  "/forest-wellness-resort-near-delhi/",
  "/frequently-asked-questions/",
  "/gallery/",
  "/global-spiritual-revolution-mission/",
  "/health-healing/",
  "/learning-training/",
  "/lifestyle-wisdom/",
  "/meditation/",
  "/meditation/benefits-of-meditation/",
  "/meditation/best-time-to-meditate/",
  "/meditation/guided-meditation/",
  "/meditation/how-to-meditate/",
  "/meditation/how-to-stop-overthinking/",
  "/meditation/meditation-for-sleep/",
  "/meditation/meditation-for-stress/",
  "/meditation/what-is-kundalini-awakening/",
  "/meditation/what-is-samadhi/",
  "/offline-programs/",
  "/online-meditation-programs/",
  "/podcasts/",
  "/program-families/",
  "/relationship-and-parenting/",
  "/sadhna-path/",
  "/samarthguru-anand-dham-madhopur/",
  "/samarthguru-sahaj-yoga/",
  "/samarthguru-siddharth-aulia/",
  "/samarthguru-video-discourses/",
  "/siddharth-dhyan-yoga/",
  "/siddharth-yogapeeth/",
  "/spiritual-guide/",
  "/synergic-homeopathy/",
  "/upcoming-program/",
  "/volunteer/",
  "/wisdom/",
  "/wisdom/what-happens-after-death/",
  "/wisdom/what-is-karma/",
]);
/** Pages with a changing last part: /upcoming-program/<program>/, /books-catalog/<book>/ and /centres/<city>/. */
const HINDI_DETAIL = /^\/(upcoming-program|books-catalog|centres)\/[^/]+\/$/;

export const hasHindi = (path: string) => HINDI_PAGES.has(path) || HINDI_DETAIL.test(path);

/** "/hi/about-us/" → "/about-us/"; English paths are returned as they are. */
export function englishPath(pathname: string): string {
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return p.startsWith("/hi/") ? p.slice(3) : p;
}

/** The language of an address. An unknown address under /hi/ is the (English) not-found page. */
export function langOf(pathname: string | null): Lang {
  if (!pathname) return "en";
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return p.startsWith("/hi/") && hasHindi(englishPath(p)) ? "hi" : "en";
}

/** Points a link of this site to its Hindi page, if there is one; ?query and #hash are kept. */
export function hindiHref(href: string): string {
  const [, path, rest] = /^([^?#]*)(.*)$/.exec(href)!;
  return hasHindi(path) ? `/hi${path}${rest}` : href;
}

/** hreflang links that tell search engines about both versions of a page. */
export const languageAlternates = (path: string) =>
  hasHindi(path) ? { languages: { en: path, hi: `/hi${path}`, "x-default": path } } : {};
