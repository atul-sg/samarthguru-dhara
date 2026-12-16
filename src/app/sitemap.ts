import type { MetadataRoute } from "next";
import { SEO, SITE_URL } from "@/lib/seo";
import { BOOKS } from "@/lib/content";
import { bookSlug } from "@/components/BookCard";
import { getUpcoming } from "@/lib/cal";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  // Static pages carry no lastmod: stamping them "now" on every rebuild tells search engines
  // they changed when they did not, and Google then ignores lastmod for the whole site.
  const pages = Object.keys(SEO).map((path) => ({
    url: SITE_URL + path,
    ...(path === "/" || path.includes("program") || path === "/calendar/" ? { lastModified: now } : {}),
    changeFrequency: (path === "/" || path.includes("program") || path === "/calendar/" ? "daily" : "weekly") as "daily" | "weekly",
    priority: path === "/" ? 1 : path.split("/").length <= 3 ? 0.8 : 0.6,
  }));
  const books = BOOKS.map((b) => ({ url: `${SITE_URL}/books-catalog/${bookSlug(b)}/`, priority: 0.5 }));
  const { programs } = await getUpcoming(120);
  const progs = programs.map((p) => ({ url: `${SITE_URL}/upcoming-program/${p.slug}/`, lastModified: now, priority: 0.5 }));
  return [...pages, ...books, ...progs];
}
