import type { MetadataRoute } from "next";
import { SEO, SITE_URL } from "@/lib/seo";
import { BOOKS } from "@/lib/content";
import { bookSlug } from "@/components/BookCard";
import { getKendras, getUpcoming } from "@/lib/cal";
import { cityPath, kendraCities } from "@/lib/kendra-cities";
import { GURUS, GURU_TERMS, FESTIVALS, FESTIVAL_TERMS } from "@/lib/articles";
import { getCategoriesSafe, getPostsSafe } from "@/lib/blog";
import { hasHindi } from "@/i18n/config";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  // Static pages carry no lastmod: stamping them "now" on every rebuild tells search engines
  // they changed when they did not, and Google then ignores lastmod for the whole site.
  const pages = Object.keys(SEO).map((path) => ({
    url: SITE_URL + path,
    ...(path === "/" || path.includes("program") || path === "/calendar/" ? { lastModified: now } : {}),
    ...(SEO[path].updated ? { lastModified: new Date(SEO[path].updated), images: [new URL(SEO[path].image!, `${SITE_URL}/`).href] } : {}),
    changeFrequency: (path === "/" || path.includes("program") || path === "/calendar/" ? "daily" : "weekly") as "daily" | "weekly",
    priority: path === "/" ? 1 : path.split("/").length <= 3 ? 0.8 : 0.6,
  }));
  const books = BOOKS.map((b) => ({ url: `${SITE_URL}/books-catalog/${bookSlug(b)}/`, priority: 0.5 }));
  const { programs } = await getUpcoming(120);
  const progs = programs.map((p) => ({ url: `${SITE_URL}/upcoming-program/${p.slug}/`, lastModified: now, priority: 0.5 }));
  const insight = GURUS.length
    ? [
        { url: `${SITE_URL}/spiritual-gurus/`, changeFrequency: "weekly" as const, priority: 0.7 },
        ...GURU_TERMS.map((t) => ({ url: SITE_URL + t.path, priority: 0.5 })),
        ...GURUS.map((g) => ({ url: SITE_URL + g.path, lastModified: new Date(g.modified || g.date), priority: 0.6 })),
      ]
    : [];
  const festivals = FESTIVALS.length
    ? [
        { url: `${SITE_URL}/festival-significance/`, changeFrequency: "weekly" as const, priority: 0.7 },
        ...FESTIVAL_TERMS.map((t) => ({ url: SITE_URL + t.path, priority: 0.5 })),
        ...FESTIVALS.map((f) => ({ url: SITE_URL + f.path, lastModified: new Date(f.modified || f.date), priority: 0.6 })),
      ]
    : [];
  const [posts, cats] = await Promise.all([getPostsSafe(), getCategoriesSafe()]);
  const blog = posts
    ? [
        { url: `${SITE_URL}/blog/`, changeFrequency: "weekly" as const, priority: 0.7 },
        ...cats.map((c) => ({ url: SITE_URL + c.path, priority: 0.5 })),
        ...posts.map((a) => ({ url: SITE_URL + a.path, lastModified: new Date(a.modified || a.date), priority: 0.6 })),
      ]
    : [];
  const centres = kendraCities((await getKendras()).kendras).map((c) => ({ url: SITE_URL + cityPath(c), priority: 0.6 }));
  const english: MetadataRoute.Sitemap = [...pages, ...insight, ...festivals, ...blog, ...books, ...progs, ...centres];
  // Each page with a Hindi version is listed in both languages, each naming the other.
  return english.flatMap((entry) => {
    const path = entry.url.slice(SITE_URL.length);
    if (!hasHindi(path)) return [entry];
    const hi = `${SITE_URL}/hi${path}`;
    const alternates = { languages: { en: entry.url, hi, "x-default": entry.url } };
    return [{ ...entry, alternates }, { ...entry, url: hi, alternates }];
  });
}
