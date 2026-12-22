/**
 * The seeker's path to Param Pad: the levels of Sahaj Yoga grouped into stages of growth, each
 * with the description the calendar API gives for its program.
 */
import "server-only";
import snapshot from "@/content/sadhna-levels.json";
import { getProgramCatalogue, getUpcoming, type Program, type ProgramInfo } from "./cal";
import { PATH_LEVELS } from "./content";
import { slugify } from "./format";

/** Param Pad is the summit of the path; the levels after it are the journey beyond. */
export const SUMMIT = 26;

/** The stages follow the words of the descriptions: Divine, Self, Cosmic, Existential, Ultimate, Eternal. */
export const STAGES = [
  {
    from: 1,
    to: 8,
    name: "The Divine within",
    grow: "You turn inward and meet the Divine in your own experience: as sound, light, elixir, word, energy, fragrance and awareness.",
  },
  {
    from: 9,
    to: 14,
    name: "Knowing the Self",
    grow: "You realise who you are. Bliss and love ripen, and the line between the Self and the Whole dissolves.",
  },
  {
    from: 15,
    to: 19,
    name: "One with the cosmos",
    grow: "Remembrance widens. The word, consciousness, bliss and love you found within are now found throughout the cosmos.",
  },
  {
    from: 20,
    to: 22,
    name: "Rooted in existence",
    grow: "What was an experience becomes your ground: you are rooted in the consciousness, bliss and love of existence itself.",
  },
  {
    from: 23,
    to: SUMMIT,
    name: "The ultimate",
    grow: "You live in Godliness as truth, wellness, beauty and love, until in total silence you reach Param Pad.",
  },
  {
    from: SUMMIT + 1,
    to: 28,
    name: "Beyond the summit",
    grow: "The climb is over and the celebration begins: eternal love and enlightened living, every day.",
  },
];

/** "Ananda Yoga", "Anand Yoga" and "Siddharth Dhyan yoga" all compare the same. */
export const programKey = (s: string) =>
  String(s || "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(spl|special)\b/g, " ")
    .replace(/[^a-z]+/g, "")
    .replace(/ananda/g, "anand")
    .replace(/nirvaan/g, "nirvan")
    .replace(/shabd(a)?/g, "shabd")
    .replace(/yog(a)?$/g, "yoga");

const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&rsquo;|&#0?39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** A description's Yoga name ("Cosmic Word Yoga", on its own line in bold) and its main paragraph. */
function describe(info?: ProgramInfo): { gain?: string; text: string } {
  const paras = (info?.description?.html || "").split(/<\/p>/i).filter((p) => plain(p));
  const titled = paras.length > 1 && /<strong>/i.test(paras[0]) && plain(paras[0]).length < 60;
  const text = plain(paras[titled ? 1 : 0] || "")
    .replace(/\s*It is mandatory to do .+? for all participants below 65 years\./i, "") // shown as "Before this level"
    .replace(/\b(in) \1\b/gi, "$1")
    .replace(/\.\.$/, ".");
  return { gain: titled ? plain(paras[0]) : undefined, text };
}

export type SadhnaLevel = {
  n: number;
  id: string;
  name: string;
  /** What the level is about, in two or three words: "Divine Sound", "Cosmic Love Yoga". */
  gain?: string;
  text: string;
  /** "First Enlightenment", where the description says the level leads to it. */
  milestone?: string;
  pragya?: string;
  href: string;
  next?: Program;
};

export async function getSadhnaPath(): Promise<SadhnaLevel[]> {
  const [catalogue, { programs, today }] = await Promise.all([getProgramCatalogue(), getUpcoming(365)]);
  const byName = new Map<string, ProgramInfo>();
  for (const p of catalogue) if (!byName.has(programKey(p.name))) byName.set(programKey(p.name), p);

  return PATH_LEVELS.map((lv) => {
    const key = programKey(lv.name);
    const live = describe(byName.get(key));
    // The calendar is unreachable or has no text for this level: use the saved copy.
    const { gain, text } = live.text ? live : (snapshot as Record<string, { gain?: string; text: string }>)[lv.n];
    const id = slugify(lv.name);
    return {
      n: lv.n,
      id,
      name: lv.name,
      gain: gain || lv.en,
      text,
      milestone: /\b(First|Second|Third|Fourth|Fifth) Enlightenment\b/.exec(text)?.[0],
      pragya: lv.pragya,
      href: lv.href || `/samarthguru-sahaj-yoga/${lv.n > 14 ? "?tab=bhakti" : ""}#${id}`,
      next: programs.find((p) => programKey(p.title) === key && p.start_date >= today),
    };
  });
}
