/**
 * /llms.txt: a plain-text guide to the site for AI assistants (ChatGPT, Claude, Perplexity…),
 * following https://llmstxt.org. It says what Samarthguru Dhara is and links the key pages with
 * their descriptions, so an assistant can answer questions about it and cite the right page.
 */
import { SEO, SITE_URL, NOINDEX } from "@/lib/seo";
import { CONTACT, SITE_DESCRIPTION } from "@/lib/site";
import { ASHRAMS, BOOKS, FAQ_GENERAL } from "@/lib/content";
import { GURUS, FESTIVALS } from "@/lib/articles";
import { bookSlug } from "@/components/BookCard";

export const dynamic = "force-static";

const SECTIONS: [string, string[]][] = [
  ["About", ["/about-us/", "/samarthguru-siddharth-aulia/", "/frequently-asked-questions/"]],
  [
    "Programs and the path",
    [
      "/samarthguru-sahaj-yoga/",
      "/sadhna-path/",
      "/siddharth-dhyan-yoga/",
      "/upcoming-program/",
      "/calendar/",
      "/offline-programs/",
      "/online-meditation-programs/",
      "/program-families/",
      "/health-healing/",
      "/lifestyle-wisdom/",
      "/relationship-and-parenting/",
      "/learning-training/",
      "/siddharth-yogapeeth/",
    ],
  ],
  ["Places", ["/ashrams/", "/centres/", "/contact/"]],
  ["Wisdom", ["/wisdom/", "/spiritual-gurus/", "/festival-significance/", "/books-catalog/", "/gallery/"]],
];

const link = (path: string, title: string, desc?: string) => `- [${title}](${SITE_URL}${path})${desc ? `: ${desc}` : ""}`;

export function GET() {
  if (NOINDEX) return new Response("", { status: 404 });
  const out: string[] = [
    "# Samarthguru Dhara",
    "",
    `> ${SITE_DESCRIPTION} Samarthguru Dhara was formerly known as Oshodhara.`,
    "",
    "Key facts:",
    "- Founder and guide: Samarthguru Siddharth Aulia, a living Enlightened Master.",
    "- The path: Samarthguru Sahaj Yoga, 28 levels (14 of Gyan Yoga, 14 of Bhakti Yoga). Siddharth Dhyan Yoga is the first step.",
    "- Programs run residentially at the ashrams and live online on Zoom; dates and registration are on the program calendar.",
    `- Ashrams: ${ASHRAMS.map((a) => `${a.name} (${a.place})`).join("; ")}.`,
    `- Contact: ${CONTACT.phone}, WhatsApp ${CONTACT.whatsapp}, ${CONTACT.email}. Head ashram: ${CONTACT.address}.`,
    "",
  ];
  for (const [heading, paths] of SECTIONS) {
    out.push(`## ${heading}`, "");
    for (const p of paths) if (SEO[p]) out.push(link(p, SEO[p].title, SEO[p].description));
    out.push("");
  }
  out.push("## Frequently asked questions", "");
  for (const [q, a] of FAQ_GENERAL) out.push(`### ${q}`, "", a, "");
  if (GURUS.length) {
    out.push("## Spiritual gurus (Insight articles)", "");
    for (const g of GURUS) out.push(link(g.path, g.title));
    out.push("");
  }
  if (FESTIVALS.length) {
    out.push("## Festival significance articles", "");
    for (const f of FESTIVALS) out.push(link(f.path, f.title));
    out.push("");
  }
  out.push("## Books by Samarthguru Siddharth Aulia", "");
  for (const b of BOOKS) out.push(link(`/books-catalog/${bookSlug(b)}/`, b.title, b.blurb));
  out.push("", "## Optional", "", link("/sitemap.xml", "Sitemap", "every page, including each upcoming program date"), "");
  return new Response(out.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
