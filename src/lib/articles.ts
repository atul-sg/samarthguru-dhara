/**
 * The Insight section: spiritual-guru articles imported from the old WordPress site
 * (npm run import:wp), served at the same URLs they had there (/spiritual-gurus/<slug>/).
 */
import gurus from "@/content/wp/gurus.json";
import guruTerms from "@/content/wp/guru-terms.json";
import { isMainGuruPath } from "./guru-paths";

export type Term = { slug: string; name: string };
export type Article = {
  id: number;
  kind: "post" | "festival" | "guru";
  slug: string;
  path: string;
  title: string;
  seoTitle: string;
  description: string;
  excerpt: string;
  date: string;
  modified: string;
  image: { url: string; alt: string; width?: number; height?: number } | null;
  categories: Term[];
  tags: Term[];
  words: number;
  html: string;
};
export type Category = { id: number; slug: string; path: string; name: string; description: string; seoTitle: string; count: number };

/** The main guru articles; the regional /in/en/ and /us/en/ copies only redirect (see guru-paths.ts). */
// The URL segment is what counts: a few WordPress slugs ("…-2-2") differ from their public URL.
export const GURUS = (gurus as unknown as Article[])
  .filter((g) => isMainGuruPath(g.path))
  .map((g) => ({
    ...g,
    excerpt: /^Table of Contents/i.test(g.excerpt) ? plainExcerpt(g.html) : g.excerpt,
    title: g.title.replace(/\u00a0/g, " ").trim(),
    slug: g.path.split("/").filter(Boolean).pop() || g.slug,
  }));

/** First ~220 characters of an article's text, skipping its table of contents. */
function plainExcerpt(html: string): string {
  const text = html
    .replace(/<div[^>]*id="ez-toc-container"[\s\S]*?<\/nav>\s*<\/div>/, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&#8217;|&rsquo;/g, "’")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 220 ? text.slice(0, 220).replace(/\s+\S*$/, "") + "…" : text;
}
export const GURU_TERMS = guruTerms as unknown as Category[];
export const ALL_ARTICLES = GURUS;

/** The section's name in menus and breadcrumbs. */
export const INSIGHT = { label: "Insight", href: "/spiritual-gurus/" };

export const findGuru = (slug: string) => GURUS.find((p) => p.slug === slug);
export const gurusWithTerm = (slug: string) => GURUS.filter((g) => g.tags.some((t) => t.slug === slug));

/** Up to `n` other articles of the same kind, preferring ones that share a category or tag. */
export function related(a: Article, n = 3): Article[] {
  const pool = ALL_ARTICLES.filter((x) => x.kind === a.kind && x.id !== a.id);
  const keys = new Set([...a.categories, ...a.tags].map((t) => t.slug));
  const score = (x: Article) => [...x.categories, ...x.tags].filter((t) => keys.has(t.slug)).length;
  return pool.sort((x, y) => score(y) - score(x) || (x.date < y.date ? 1 : -1)).slice(0, n);
}

export const readMinutes = (a: Article) => Math.max(1, Math.round(a.words / 200));
