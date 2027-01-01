import type { NextConfig } from "next";
import { LEGACY_PAGES, PAGE_REDIRECTS } from "./src/lib/legacy-urls";
import gurus from "./src/content/wp/gurus.json";
import festivals from "./src/content/wp/festivals.json";
import { REGIONAL_GURU_REDIRECTS } from "./src/lib/guru-paths";

// The Insight articles (spiritual gurus, festival significance) are imported and served here at
// their old URLs; until they are imported, those URLs go to WordPress like the blog posts.
const GURUS_SERVED = gurus.length > 0;
const FESTIVALS_SERVED = festivals.length > 0;
const served = (source: string) =>
  (GURUS_SERVED && source.startsWith("/spiritual-gurus/")) || (FESTIVALS_SERVED && source.startsWith("/festival-significance/"));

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
  // The video search index is read from disk at runtime (src/lib/video-search.ts).
  outputFileTracingIncludes: { "/api/assistant": ["./content/videos/**"], "/api/whatsapp": ["./content/videos/**"] },
  images: { unoptimized: true },
  // The old site used trailing slashes (/about-us/); keeping them keeps every URL identical.
  trailingSlash: true,
  async redirects() {
    const r = PAGE_REDIRECTS.map(([source, destination]) => ({ source, destination, permanent: true }));
    if (!LEGACY_ORIGIN) {
      r.push(
        ...LEGACY_PAGES.filter(([source]) => !served(source)).map(([source, destination]) => ({
          source,
          destination: toWp(source, destination),
          permanent: true,
        }))
      );
    }
    // Blog posts (/<slug>/), /blog/ and /category/<slug>/ are pages here, read live from WordPress
    // (src/lib/blog.ts). WordPress paginated the blog; it is one page here.
    r.push({ source: "/blog/page/:n/", destination: "/blog/", permanent: true });
    r.push({ source: "/category/:slug/page/:n/", destination: "/category/:slug/", permanent: true });
    // WordPress archives with no page here (Google knows some of them), and the address of its old sitemap.
    r.push({ source: "/tag/:path*/", destination: "/blog/", permanent: true });
    r.push({ source: "/author/:path*/", destination: "/blog/", permanent: true });
    r.push({ source: "/category/spiritual-quotient/", destination: "/blog/", permanent: true }); // no posts left in it
    r.push({ source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true });
    if (GURUS_SERVED) {
      // WordPress paginated the listing; it is one page here.
      r.push({ source: "/spiritual-gurus/page/:n/", destination: "/spiritual-gurus/", permanent: true });
      r.push(...REGIONAL_GURU_REDIRECTS.map(([source, destination]) => ({ source, destination, permanent: true })));
      r.push({ source: "/:region(in|us)/en/spiritual-gurus/", destination: "/spiritual-gurus/", permanent: true });
      r.push({ source: "/country-spiritual/:slug/page/:n/", destination: "/country-spiritual/:slug/", permanent: true });
    }
    if (FESTIVALS_SERVED) {
      // WordPress paginated the listing (10 a page); it is one page here.
      r.push({ source: "/festival-significance/page/:n/", destination: "/festival-significance/", permanent: true });
      r.push({ source: "/country/:slug/page/:n/", destination: "/country/:slug/", permanent: true });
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
