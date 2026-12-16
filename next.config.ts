import type { NextConfig } from "next";
import { LEGACY_PAGES, LEGACY_POSTS, PAGE_REDIRECTS } from "./src/lib/legacy-urls";

/** The old WordPress site, kept running somewhere private, e.g. https://old.samarthgurudhara.org */
const LEGACY_ORIGIN = (process.env.LEGACY_ORIGIN || "").replace(/\/$/, "");

/** Public address of the WordPress site that keeps the articles (see src/lib/site.ts). */
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://samarthgurudhara.org").replace(/\/$/, "");
const WORDPRESS_URL = (process.env.NEXT_PUBLIC_WORDPRESS_URL || SITE_URL).replace(/\/$/, "");
// When WordPress has its own address, old article URLs that reach this app are sent there, same path.
const WP_ELSEWHERE = new URL(WORDPRESS_URL).host !== new URL(SITE_URL).host;
const toWp = (source: string, fallback: string) => (WP_ELSEWHERE ? WORDPRESS_URL + source : fallback);

const nextConfig: NextConfig = {
  output: "standalone",
  images: { unoptimized: true },
  // The old site used trailing slashes (/about-us/); keeping them keeps every URL identical.
  trailingSlash: true,
  async redirects() {
    const r = PAGE_REDIRECTS.map(([source, destination]) => ({ source, destination, permanent: true }));
    if (!LEGACY_ORIGIN) {
      r.push(...LEGACY_PAGES.map(([source, destination]) => ({ source, destination: toWp(source, destination), permanent: true })));
      r.push(...LEGACY_POSTS.map((slug) => ({ source: `/${slug}/`, destination: toWp(`/${slug}/`, "/wisdom/"), permanent: true })));
    }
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
