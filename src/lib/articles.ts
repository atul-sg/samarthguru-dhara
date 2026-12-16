/**
 * The Insight section: spiritual-guru articles imported from the old WordPress site
 * (npm run import:wp), served at the same URLs they had there (/spiritual-gurus/<slug>/).
 */
import gurus from "@/content/wp/gurus.json";
import guruTerms from "@/content/wp/guru-terms.json";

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

export const GURUS = gurus as unknown as Article[];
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
