import type { MetadataRoute } from "next";
import { SEO, SITE_URL } from "@/lib/seo";
import { BOOKS } from "@/lib/content";
import { bookSlug } from "@/components/BookCard";
import { getUpcoming } from "@/lib/cal";
import { ALL_ARTICLES, CATEGORIES, FESTIVALS, GURUS, POSTS } from "@/lib/articles";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages = Object.keys(SEO).map((path) => ({
    url: SITE_URL + path,
    lastModified: now,
    changeFrequency: (path === "/" || path.includes("program") || path === "/calendar/" ? "daily" : "weekly") as "daily" | "weekly",
    priority: path === "/" ? 1 : path.split("/").length <= 3 ? 0.8 : 0.6,
  }));
  const books = BOOKS.map((b) => ({ url: `${SITE_URL}/books-catalog/${bookSlug(b)}/`, lastModified: now, priority: 0.5 }));
  const { programs } = await getUpcoming(120);
  const progs = programs.map((p) => ({ url: `${SITE_URL}/upcoming-program/${p.slug}/`, lastModified: now, priority: 0.5 }));
  const listings = [
    POSTS.length && "/blog/",
    FESTIVALS.length && "/festival-significance/",
    GURUS.length && "/spiritual-gurus/",
    ...CATEGORIES.map((c) => c.path),
  ]
    .filter((p): p is string => typeof p === "string")
    .map((p) => ({ url: SITE_URL + p, lastModified: now, changeFrequency: "weekly" as const, priority: 0.6 }));
  const articles = ALL_ARTICLES.map((a) => ({ url: SITE_URL + a.path, lastModified: new Date(a.modified || a.date), priority: 0.6 }));
  return [...pages, ...listings, ...articles, ...books, ...progs];
}
