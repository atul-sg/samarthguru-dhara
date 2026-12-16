#!/usr/bin/env node
/**
 * Imports the old WordPress site's Insight articles into this project, so the new site serves them
 * at the same URLs: the spiritual gurus (/spiritual-gurus/<slug>/, /country-spiritual/<tag>/) and
 * the festival articles (/festival-significance/<slug>/, /country/<tag>/).
 *
 *   node scripts/import-wordpress.mjs            # import from https://samarthgurudhara.org
 *   WP_ORIGIN=https://staging.example node scripts/import-wordpress.mjs
 *
 * Writes src/content/wp/{gurus,guru-terms,festivals,festival-terms}.json and downloads every image
 * the articles use into public/wp-content/uploads/ (same paths as on WordPress, so image URLs keep
 * working too). Safe to run again: it overwrites the JSON and skips images already downloaded.
 */
import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

const ORIGIN = (process.env.WP_ORIGIN || "https://samarthgurudhara.org").replace(/\/$/, "");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "src/content/wp");
const PUBLIC = path.join(ROOT, "public");
const UA = { "User-Agent": "samarthguru-dhara-importer/1.0" };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, as = "json", tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: UA });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return as === "json" ? { data: await res.json(), res } : as === "text" ? await res.text() : Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(800 * i);
    }
  }
}

async function all(type, extra = "") {
  const items = [];
  for (let page = 1; ; page++) {
    const { data, res } = await get(`${ORIGIN}/wp-json/wp/v2/${type}?per_page=100&page=${page}&_embed=wp:featuredmedia,wp:term${extra}`);
    items.push(...data);
    if (page >= Number(res.headers.get("X-WP-TotalPages") || 1)) break;
  }
  return items;
}

const decode = (s) =>
  String(s || "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const text = (html) => decode(String(html || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const pathOf = (link) => new URL(link, ORIGIN).pathname;

/** SEO tags as Rank Math rendered them on the live page. */
async function seoOf(link) {
  try {
    const html = await get(link, "text");
    const meta = (attr, name) => {
      const m = html.match(new RegExp(`<meta[^>]+${attr}=["']${name}["'][^>]*>`, "i"));
      const c = m && m[0].match(/content=["']([^"']*)["']/i);
      return c ? decode(c[1]) : "";
    };
    const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    return { seoTitle: t ? decode(t[1]).trim() : "", description: meta("name", "description"), ogImage: meta("property", "og:image") };
  } catch (e) {
    console.warn("  ! no SEO tags for", link, e.message);
    return { seoTitle: "", description: "", ogImage: "" };
  }
}

/** Local path → where to download it from. */
const images = new Map();
// Images pasted from Google Docs are hot-linked from lh*.googleusercontent.com; those links can
// expire, so they are downloaded too and served from /wp-content/uploads/external/.
const EXTERNAL = /^https:\/\/lh\d(-rt)?\.googleusercontent\.com\//;
const local = (url) => {
  if (!url) return "";
  const u = new URL(url, ORIGIN);
  if (EXTERNAL.test(u.href)) {
    const p = `/wp-content/uploads/external/${createHash("sha1").update(u.href).digest("hex").slice(0, 16)}.jpg`;
    images.set(p, u.href);
    return p;
  }
  if (u.origin !== new URL(ORIGIN).origin || !u.pathname.startsWith("/wp-content/uploads/")) return url;
  images.set(u.pathname, ORIGIN + u.pathname);
  return u.pathname;
};

/** Keeps the article's own markup, drops scripts, inline handlers, builder noise and srcset. */
function clean(html) {
  const host = new URL(ORIGIN).host.replace(/^www\./, "");
  return String(html || "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\s*(script|style|noscript|form|object|embed)[\s\S]*?<\/\s*\1\s*>/gi, "")
    .replace(/<iframe[^>]*src=["'](?!https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com|player\.vimeo\.com)\/)[^"']*["'][^>]*>\s*<\/iframe>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(srcset|sizes|data-[\w-]+|loading|decoding|fetchpriority|style)\s*=\s*("[^"]*"|'[^']*')/gi, "")
    .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, "")
    .replace(/(src)=["']([^"']+)["']/gi, (_, a, u) => `${a}="${local(u)}"`)
    .replace(new RegExp(`href=["']https?://(www\\.)?${host.replace(/\./g, "\\.")}(/[^"']*)?["']`, "gi"), (_, w, p) => `href="${p || "/"}"`)
    .replace(/<p[^>]*>\s*(&nbsp;)?\s*<\/p>/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function featured(item) {
  const m = item._embedded?.["wp:featuredmedia"]?.[0];
  return m?.source_url ? { url: m.source_url, alt: m.alt_text || "", width: m.media_details?.width, height: m.media_details?.height } : null;
}
const termsOf = (item, taxonomy) =>
  (item._embedded?.["wp:term"] || []).flat().filter((t) => t && t.taxonomy === taxonomy).map((t) => ({ slug: t.slug, name: decode(t.name) }));

async function convert(item, kind) {
  const seo = await seoOf(item.link);
  const img = featured(item);
  const html = clean(item.content?.rendered);
  return {
    id: item.id,
    kind,
    slug: item.slug,
    path: pathOf(item.link),
    title: decode(item.title?.rendered),
    seoTitle: seo.seoTitle,
    description: seo.description || text(item.excerpt?.rendered).slice(0, 160),
    excerpt: (text(item.excerpt?.rendered) || text(html.replace(/<div[^>]*id="ez-toc-container"[\s\S]*?<\/nav>\s*<\/div>/, "")).slice(0, 220)).replace(/^Table of Contents\s*Toggle\s*/i, ""),
    date: item.date_gmt ? item.date_gmt + "Z" : item.date,
    modified: item.modified_gmt ? item.modified_gmt + "Z" : item.modified,
    image: img ? { ...img, url: local(img.url) } : seo.ogImage ? { url: local(seo.ogImage), alt: "" } : null,
    categories: termsOf(item, "category"),
    tags: [...termsOf(item, "country"), ...termsOf(item, "country-spiritual"), ...termsOf(item, "post_tag")],
    words: text(html).split(" ").length,
    html,
  };
}

async function convertAll(type, kind) {
  const items = (await all(type)).filter((i) => i.status === "publish");
  const out = [];
  for (const [n, item] of items.entries()) {
    process.stdout.write(`\r  ${kind}: ${n + 1}/${items.length}   `);
    out.push(await convert(item, kind));
  }
  process.stdout.write("\n");
  return out.sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** A taxonomy's tag pages that have articles, with their Rank Math title and description. */
async function termsFor(taxonomy) {
  const { data: terms } = await get(`${ORIGIN}/wp-json/wp/v2/${taxonomy}?per_page=100`);
  const out = [];
  for (const t of terms.filter((t) => t.count > 0)) {
    const seo = await seoOf(t.link);
    out.push({ id: t.id, slug: t.slug, path: pathOf(t.link), name: decode(t.name), description: seo.description || text(t.description), seoTitle: seo.seoTitle, count: t.count });
  }
  return out;
}

async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

async function main() {
  console.log(`Importing from ${ORIGIN}`);
  await mkdir(OUT, { recursive: true });

  const write = (name, data) => writeFile(path.join(OUT, name), JSON.stringify(data, null, 1) + "\n");

  // spiritual gurus, and their "country-spiritual" tag pages (e.g. /country-spiritual/global/)
  const gurus = await convertAll("spiritual-gurus", "guru");
  const guruTerms = await termsFor("country-spiritual");
  await Promise.all([write("gurus.json", gurus), write("guru-terms.json", guruTerms)]);
  console.log(`  wrote ${gurus.length} guru articles and ${guruTerms.length} tag pages`);

  // festival articles, and their "country" tag pages (e.g. /country/global/)
  const festivals = await convertAll("festival", "festival");
  const festivalTerms = await termsFor("country");
  await Promise.all([write("festivals.json", festivals), write("festival-terms.json", festivalTerms)]);
  console.log(`  wrote ${festivals.length} festival articles and ${festivalTerms.length} tag pages`);

  let got = 0, failed = 0, n = 0;
  for (const [p, from] of images) {
    n++;
    process.stdout.write(`\r  images: ${n}/${images.size}   `);
    const dest = path.join(PUBLIC, decodeURIComponent(p));
    if (await exists(dest)) continue;
    try {
      const buf = await get(from, "buffer");
      await mkdir(path.dirname(dest), { recursive: true });
      await writeFile(dest, buf);
      got++;
    } catch (e) {
      failed++;
      console.warn(`\n  ! image ${p}: ${e.message}`);
    }
  }
  console.log(`\n  images: ${got} downloaded, ${images.size - got - failed} already there, ${failed} failed`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
