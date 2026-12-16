/**
 * Articles imported from the old WordPress site (scripts/import-wordpress.mjs): blog posts,
 * festival articles and saint biographies, served at the same URLs they had on WordPress.
 */
import posts from "@/content/wp/posts.json";
import festivals from "@/content/wp/festivals.json";
import gurus from "@/content/wp/gurus.json";
import categories from "@/content/wp/categories.json";
import archives from "@/content/wp/archives.json";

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
type ArchiveSeo = { seoTitle: string; description: string; ogImage: string };

export const POSTS = posts as unknown as Article[];
export const FESTIVALS = festivals as unknown as Article[];
export const GURUS = gurus as unknown as Article[];
export const CATEGORIES = categories as unknown as Category[];
export const ARCHIVES = archives as unknown as Record<string, ArchiveSeo>;
export const ALL_ARTICLES = [...POSTS, ...FESTIVALS, ...GURUS];

export const KIND_LABEL: Record<Article["kind"], { label: string; href: string }> = {
  post: { label: "Blog", href: "/blog/" },
  festival: { label: "Festival significance", href: "/festival-significance/" },
  guru: { label: "Spiritual gurus", href: "/spiritual-gurus/" },
};

export const findPost = (slug: string) => POSTS.find((p) => p.slug === slug);
export const findFestival = (slug: string) => FESTIVALS.find((p) => p.slug === slug);
export const findGuru = (slug: string) => GURUS.find((p) => p.slug === slug);
export const postsInCategory = (slug: string) => POSTS.filter((p) => p.categories.some((c) => c.slug === slug));

/** Up to `n` other articles of the same kind, preferring ones that share a category or tag. */
export function related(a: Article, n = 3): Article[] {
  const pool = ALL_ARTICLES.filter((x) => x.kind === a.kind && x.id !== a.id);
  const keys = new Set([...a.categories, ...a.tags].map((t) => t.slug));
  const score = (x: Article) => [...x.categories, ...x.tags].filter((t) => keys.has(t.slug)).length;
  return pool.sort((x, y) => score(y) - score(x) || (x.date < y.date ? 1 : -1)).slice(0, n);
}

export const readMinutes = (a: Article) => Math.max(1, Math.round(a.words / 200));
