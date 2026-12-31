/**
 * The site summary: what Samarthguru Dhara is, key facts, the main pages with their descriptions,
 * the FAQ, the Insight articles and the books. It is served as /llms.txt for AI crawlers and is the
 * knowledge the on-site assistant answers from (src/app/api/assistant).
 */
import { SEO, SITE_URL } from "@/lib/seo";
import { CONTACT, SITE_DESCRIPTION } from "@/lib/site";
import { ASHRAMS, BOOKS, FAQ_GENERAL, PATH_LEVELS } from "@/lib/content";
import { getProgramCatalogue } from "@/lib/cal";
import { HATH_PROGRAMS, KARMA_PROGRAMS, listedProgram, listedText } from "@/lib/program-guide";
import { GURUS, FESTIVALS } from "@/lib/articles";
import { MEDITATION_GUIDES, guidePath } from "@/lib/meditation-guides";
import { bookSlug } from "@/components/BookCard";

const SECTIONS: [string, string[]][] = [
  ["About", ["/about-us/", "/samarthguru-siddharth-aulia/", "/global-spiritual-revolution-mission/", "/frequently-asked-questions/"]],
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
  ["Wisdom", ["/wisdom/", "/meditation/", ...MEDITATION_GUIDES.map(guidePath), "/spiritual-gurus/", "/festival-significance/", "/books-catalog/", "/samarthguru-video-discourses/", "/podcasts/", "/gallery/"]],
];

const link = (path: string, title: string, desc?: string) => `- [${title}](${SITE_URL}${path})${desc ? `: ${desc}` : ""}`;

export async function buildSiteSummary(): Promise<string> {
  const catalogue = await getProgramCatalogue();
  const out: string[] = [
    "# Samarthguru Dhara",
    "",
    `> ${SITE_DESCRIPTION} Samarthguru Dhara was formerly known as Oshodhara.`,
    "",
    "Key facts:",
    "- Founder and guide: Samarthguru Siddharth Aulia, a living Enlightened Master.",
    "- The path: Samarthguru Sahaj Yoga, 28 levels (14 of Gyan Yoga, 14 of Bhakti Yoga). Siddharth Dhyan Yoga is the first step.",
    `- Beside the levels: ${HATH_PROGRAMS.length} Hath Yoga (healthy living) and ${KARMA_PROGRAMS.length} Karma Yoga (proactive living) programs.`,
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
  out.push("## Levels of the Sahaj Yoga path", "", "The Essential Pragya of a level is to be completed before it; seekers above the age of 65 are exempt.", "");
  for (const lv of PATH_LEVELS)
    out.push(`- Level ${lv.n}, ${lv.name}${lv.en ? ` (${lv.en})` : ""}${lv.pragya ? `. Essential Pragya: ${lv.pragya}` : ""}`);
  out.push("");
  for (const [heading, programs] of [["Hath Yoga programs", HATH_PROGRAMS], ["Karma Yoga programs", KARMA_PROGRAMS]] as const) {
    out.push(`## ${heading}`, "");
    for (const g of programs.map((x) => listedProgram(x.name, catalogue)))
      out.push(`- ${g.name}${g.en ? ` (${g.en})` : ""}: ${[g.days, listedText(g)].filter(Boolean).join(". ")}${g.before ? ` Essential before ${g.before}.` : ""}`);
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
  out.push("", "## Every page", "", link("/sitemap.xml", "Sitemap", "every page, including each upcoming program date"), "");
  return out.join("\n");
}
