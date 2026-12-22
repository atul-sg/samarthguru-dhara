import type { MetadataRoute } from "next";
import { NOINDEX, SITE_URL } from "@/lib/seo";

/**
 * AI search and assistant crawlers, named so it is explicit that they may read the site: ChatGPT
 * (OAI-SearchBot for search, ChatGPT-User for links people open, GPTBot for training), Claude,
 * Perplexity, Google's Gemini (Google-Extended), Apple, Bing Copilot and Meta. They get the same
 * rules as everyone else.
 */
const AI_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "bingbot",
  "meta-externalagent",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  if (NOINDEX) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/"] },
      { userAgent: AI_BOTS, allow: "/", disallow: ["/api/", "/admin/"] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
