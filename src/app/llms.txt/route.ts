/**
 * /llms.txt: a plain-text guide to the site for AI assistants (ChatGPT, Claude, Perplexity…),
 * following https://llmstxt.org. It says what Samarthguru Dhara is and links the key pages with
 * their descriptions, so an assistant can answer questions about it and cite the right page.
 */
import { NOINDEX } from "@/lib/seo";
import { buildSiteSummary } from "@/lib/site-summary";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  if (NOINDEX) return new Response("", { status: 404 });
  return new Response(await buildSiteSummary(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
