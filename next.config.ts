import type { NextConfig } from "next";
import { LEGACY_PAGES, LEGACY_POSTS, PAGE_REDIRECTS } from "./src/lib/legacy-urls";
import posts from "./src/content/wp/posts.json";
import festivals from "./src/content/wp/festivals.json";
import gurus from "./src/content/wp/gurus.json";
import categories from "./src/content/wp/categories.json";

// Articles imported from WordPress (scripts/import-wordpress.mjs) are served here at their old
// URLs, so their redirects are dropped. Anything not imported still redirects.
const served = new Set(
  [...posts, ...festivals, ...gurus, ...categories].map((a) => (a as { path: string }).path)
);
const ARCHIVE_SERVED: Record<string, boolean> = {
  "/blog/": posts.length > 0,
  "/festival-significance/:path*": festivals.length > 0,
  "/spiritual-gurus/:path*": gurus.length > 0,
  "/category/:path*": categories.length > 0,
};

/** The old WordPress site, kept running somewhere private, e.g. https://old.samarthgurudhara.org */
const LEGACY_ORIGIN = (process.env.LEGACY_ORIGIN || "").replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "standalone",
  images: { unoptimized: true },
  // The old site used trailing slashes (/about-us/); keeping them keeps every URL identical.
  trailingSlash: true,
  async redirects() {
    const r = PAGE_REDIRECTS.map(([source, destination]) => ({ source, destination, permanent: true }));
    if (!LEGACY_ORIGIN) {
      r.push(
        ...LEGACY_PAGES.filter(([source]) => !ARCHIVE_SERVED[source]).map(([source, destination]) => ({ source, destination, permanent: true }))
      );
      r.push(
        ...LEGACY_POSTS.filter((slug) => !served.has(`/${slug}/`)).map((slug) => ({ source: `/${slug}/`, destination: "/wisdom/", permanent: true }))
      );
    }
    // WordPress paginated its listings; everything is on one page here.
    if (posts.length) {
      r.push({ source: "/blog/page/:n/", destination: "/blog/", permanent: true });
      r.push({ source: "/category/:slug/page/:n/", destination: "/category/:slug/", permanent: true });
    }
    if (festivals.length) r.push({ source: "/festival-significance/page/:n/", destination: "/festival-significance/", permanent: true });
    if (gurus.length) r.push({ source: "/spiritual-gurus/page/:n/", destination: "/spiritual-gurus/", permanent: true });
    // Old feeds point readers to the listings.
    r.push({ source: "/feed/", destination: "/blog/", permanent: true });
    return r;
  },
  async rewrites() {
    if (!LEGACY_ORIGIN) return [];
    // Anything this app has no page for (blog posts, festival and saint articles, WordPress
    // assets, thank-you pages) is fetched from the old site under the same URL.
    // Note: the old site must answer for these URLs without redirecting to its own host name.
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        // pages keep their trailing slash; files (css, js, images) do not
        { source: "/:path((?!.*\\.[a-zA-Z0-9]+$).+)", destination: `${LEGACY_ORIGIN}/:path/` },
        { source: "/:path*", destination: `${LEGACY_ORIGIN}/:path*` },
      ],
    };
  },
};

export default nextConfig;
