/**
 * The blog: posts stay on WordPress (written and edited there), and are read live from its
 * open REST API so they show here inside this site's own header, menu and footer, at the same
 * URLs they have on WordPress (/<post-slug>/, /blog/, /category/<slug>/). Nothing in WordPress
 * changes. Refreshed hourly; new posts appear here on their own.
 */
import type { Article, Category } from "./articles";
import { WORDPRESS_URL } from "./site";

/** How often (seconds) the posts are read again from WordPress. */
export const BLOG_REVALIDATE = 3600;

type WpTerm = { id: number; slug: string; name: string; taxonomy: string; link: string; description?: string; count?: number };
type WpPost = {
  id: number;
  slug: string;
  link: string;
  status: string;
  date_gmt: string;
  modified_gmt: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  _embedded?: {
    "wp:featuredmedia"?: {
      source_url?: string;
      alt_text?: string;
      media_details?: { width?: number; height?: number; sizes?: Record<string, { source_url: string; width: number; height: number }> };
    }[];
    "wp:term"?: WpTerm[][];
  };
};

const decode = (s: string) =>
  String(s || "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
const text = (html: string) => decode(String(html || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const TOC = /<div[^>]*id="ez-toc-container"[\s\S]*?<\/nav>\s*<\/div>/;

/** Keeps the post's own markup; drops scripts, inline handlers, builder noise; WordPress page links become links here. */
function clean(html: string): string {
  const host = new URL(WORDPRESS_URL).host.replace(/^www\./, "").replace(/\./g, "\\.");
  return String(html || "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\s*(script|style|noscript|form|object|embed)[\s\S]*?<\/\s*\1\s*>/gi, "")
    .replace(/<iframe[^>]*src=["'](?!https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com|player\.vimeo\.com)\/)[^"']*["'][^>]*>\s*<\/iframe>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(srcset|sizes|data-[\w-]+|loading|decoding|fetchpriority|style)\s*=\s*("[^"]*"|'[^']*')/gi, "")
    .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, "")
    // pages (not files under /wp-content/) open here; every old page URL is served by this site
    .replace(new RegExp(`href=["']https?://(www\\.)?${host}(?!/wp-content/)(/[^"']*)?["']`, "gi"), (_, _w, p) => `href="${p || "/"}"`)
    .replace(/<p[^>]*>\s*(&nbsp;)?\s*<\/p>/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const termsOf = (p: WpPost, taxonomy: string) =>
  (p._embedded?.["wp:term"] || [])
    .flat()
    .filter((t) => t && t.taxonomy === taxonomy)
    .map((t) => ({ slug: t.slug, name: decode(t.name) }));

function toArticle(p: WpPost): Article {
  const html = clean(p.content?.rendered);
  const m = p._embedded?.["wp:featuredmedia"]?.[0];
  // the "large" copy (about 1024px) is plenty for cards and the article banner; originals are ~1.7k px PNGs
  const img = m?.media_details?.sizes?.large || (m?.source_url ? { source_url: m.source_url, width: m.media_details?.width, height: m.media_details?.height } : null);
  const excerpt = (text(p.excerpt?.rendered) || text(html.replace(TOC, "")).slice(0, 220)).replace(/^Table of Contents\s*Toggle\s*/i, "");
  return {
    id: p.id,
    kind: "post",
    slug: p.slug,
    path: new URL(p.link, WORDPRESS_URL).pathname,
    title: decode(p.title?.rendered).replace(/\u00a0/g, " ").trim(),
    seoTitle: "",
    description: excerpt.slice(0, 160),
    excerpt,
    date: p.date_gmt + "Z",
    modified: p.modified_gmt + "Z",
    image: img ? { url: img.source_url, alt: m?.alt_text || "", width: img.width, height: img.height } : null,
    categories: termsOf(p, "category"),
    tags: termsOf(p, "post_tag"),
    words: text(html).split(" ").length,
    html,
  };
}

async function wpJson<T>(path: string): Promise<{ data: T; pages: number }> {
  const res = await fetch(`${WORDPRESS_URL}/wp-json/wp/v2/${path}`, {
    headers: { "User-Agent": "samarthguru-dhara-site/1.0" },
    next: { revalidate: BLOG_REVALIDATE, tags: ["blog"] },
  });
  if (!res.ok) throw new Error(`WordPress answered ${res.status} for ${path}`);
  return { data: (await res.json()) as T, pages: Number(res.headers.get("X-WP-TotalPages") || 1) };
}

/** Every published post, newest first. Throws if WordPress can't be reached. */
export async function getPosts(): Promise<Article[]> {
  const posts: WpPost[] = [];
  for (let page = 1; page <= 20; page++) {
    const { data, pages } = await wpJson<WpPost[]>(`posts?per_page=100&page=${page}&_embed=wp:featuredmedia,wp:term`);
    posts.push(...data);
    if (page >= pages) break;
  }
  return posts
    .filter((p) => p.status === "publish")
    .map(toArticle)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** Same as getPosts, but null when WordPress is down, for lists that can do without the posts (sitemap, related posts). */
export const getPostsSafe = () =>
  getPosts().catch((e) => {
    console.error("[blog]", e);
    return null;
  });

/**
 * The post at this path segment, if there is one. Throws if WordPress can't be reached: Next.js then
 * keeps showing the last good copy of the page. (Never redirect to WordPress instead: it has the same
 * address as this site, so the visitor would go round in circles.)
 */
export async function findPost(slug: string): Promise<Article | undefined> {
  return (await getPosts()).find((p) => p.path === `/${slug}/`);
}

/** Categories that have posts, biggest first. */
export async function getCategories(): Promise<Category[]> {
  const { data } = await wpJson<WpTerm[]>("categories?per_page=100&hide_empty=true");
  return data
    .filter((c) => (c.count || 0) > 0)
    .sort((a, b) => (b.count || 0) - (a.count || 0))
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      path: `/category/${c.slug}/`,
      name: decode(c.name),
      description: text(c.description || ""),
      seoTitle: "",
      count: c.count || 0,
    }));
}

export const getCategoriesSafe = () => getCategories().catch(() => [] as Category[]);

/** Up to `n` other posts, preferring ones that share a category. */
export function relatedPosts(a: Article, posts: Article[], n = 3): Article[] {
  const keys = new Set(a.categories.map((t) => t.slug));
  const score = (x: Article) => x.categories.filter((t) => keys.has(t.slug)).length;
  return posts
    .filter((x) => x.id !== a.id)
    .sort((x, y) => score(y) - score(x) || (x.date < y.date ? 1 : -1))
    .slice(0, n);
}
