/**
 * /llms-full.txt: the meditation and wisdom guides in full as Markdown, and the centres city by city, so that an
 * AI assistant can read them in one request and cite the page each part comes from. /llms.txt is the short version.
 */
import { NOINDEX, SITE_URL } from "@/lib/seo";
import { getKendras } from "@/lib/cal";
import { cityPath, kendraCities } from "@/lib/kendra-cities";
import { MEDITATION_GUIDES, guidePath, guideVideos, type Guide } from "@/lib/meditation-guides";

export const dynamic = "force-static";
export const revalidate = 3600;

const bullets = (items: string[] = []) => items.map((t) => `- ${t}`).join("\n");
const numbered = (items: string[] = []) => items.map((t, i) => `${i + 1}. ${t}`).join("\n");

const guide = (g: Guide) =>
  [
    `## ${g.h1}`,
    `Page: ${SITE_URL}${guidePath(g)}\nIn Hindi: ${SITE_URL}/hi${guidePath(g)}\nSource: discourses of Samarthguru Siddharth Aulia. Updated: ${g.updated}`,
    g.answer,
    ...(g.practices ?? []).flatMap((p) => [`### ${p.h} (${p.length})`, p.p, numbered(p.steps)]),
    ...g.sections.flatMap((s) => [`### ${s.h}`, ...(s.p ?? []), numbered(s.steps), bullets(s.list), s.after ?? ""]),
    "### Questions",
    ...g.faq.map(([q, a]) => `**${q}** ${a}`),
    g.caution ? `Please note: ${g.caution}` : "",
    "### Source videos",
    bullets(guideVideos(g).map((v) => `[${v.title}](https://www.youtube.com/watch?v=${v.id})`)),
  ]
    .filter(Boolean)
    .join("\n\n");

export async function GET() {
  if (NOINDEX) return new Response("", { status: 404 });
  const { kendras } = await getKendras();
  const cities = kendraCities(kendras).map((c) => `[Meditation centre in ${c.label}](${SITE_URL}${cityPath(c)}), ${c.region}`);
  const text = [
    "# Samarthguru Dhara: guides in full",
    `> The meditation and wisdom guides of Samarthguru Dhara, drawn from the discourses of Samarthguru Siddharth Aulia. A short overview of the whole site is at ${SITE_URL}/llms.txt.`,
    ...MEDITATION_GUIDES.map(guide),
    ...(cities.length ? ["## Meditation centres by city", bullets(cities)] : []),
  ].join("\n\n");
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
