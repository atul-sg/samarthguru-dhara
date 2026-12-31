/**
 * /llms.txt: a plain-text guide to the site for AI assistants (ChatGPT, Claude, Perplexity…),
 * following https://llmstxt.org. It says what Samarthguru Dhara is and links the key pages with
 * their descriptions, so an assistant can answer questions about it and cite the right page.
 */
import { NOINDEX, SITE_URL } from "@/lib/seo";
import { buildSiteSummary } from "@/lib/site-summary";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  if (NOINDEX) return new Response("", { status: 404 });
  const more = `## More for assistants\n\n- [Guides in full](${SITE_URL}/llms-full.txt): the whole text of the meditation and wisdom guides, with questions, answers and source videos\n- [Hindi version](${SITE_URL}/hi/): most pages also exist in Hindi under /hi/ at the same path\n`;
  return new Response(`${await buildSiteSummary()}\n${more}`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
