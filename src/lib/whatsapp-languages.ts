/**
 * The languages of the WhatsApp bot: English and the 22 official languages of India, and Japanese, which the chat on the
 * site also has. People can choose only those of the site's chat (LISTED_LANGUAGES); the others are for the fixed texts
 * around an answer to someone who writes in one of them. These texts are in src/i18n/whatsapp.json. Those of Hindi, English and most of Tamil, Telugu and
 * Japanese were written for the site; the others are machine translations from Hindi (Google; Sarvam for Kashmiri, Bodo
 * and Santali), with button labels written by hand, and no speaker has checked them yet.
 */
import texts from "@/i18n/whatsapp.json";
import { ANSWER_LANGUAGES, LANGUAGE_CODES } from "@/lib/assistant";
import type { Choice } from "@/lib/whatsapp-send";

export type BotLanguage = keyof typeof texts;
export const TEXTS: Record<BotLanguage, { watch: string; options: string; book: string; more: string; note: string; onlyText: string; sorry: string; slow: string; set: string; number: string }> = texts;

type Language = {
  /** Its own name, in the list people choose from. */
  label: string;
  english: string;
  /** Its letters, as a Unicode script. */
  script: string;
  /** Other ways people write its name. */
  also?: string[];
};
/** In the order of the list: by number of speakers, with Hindi and English first. */
export const LANGUAGES: Record<BotLanguage, Language> = {
  hi: { label: "हिन्दी", english: "Hindi", script: "Devanagari", also: ["हिंदी"] },
  en: { label: "English", english: "English", script: "Latin", also: ["अंग्रेजी", "अंग्रेज़ी", "इंग्लिश"] },
  bn: { label: "বাংলা", english: "Bengali", script: "Bengali", also: ["bangla", "बंगाली", "बांग्ला"] },
  te: { label: "తెలుగు", english: "Telugu", script: "Telugu", also: ["तेलुगु", "तेलुगू"] },
  mr: { label: "मराठी", english: "Marathi", script: "Devanagari" },
  ta: { label: "தமிழ்", english: "Tamil", script: "Tamil", also: ["तमिल"] },
  gu: { label: "ગુજરાતી", english: "Gujarati", script: "Gujarati", also: ["गुजराती"] },
  kn: { label: "ಕನ್ನಡ", english: "Kannada", script: "Kannada", also: ["कन्नड़", "कन्नड"] },
  ml: { label: "മലയാളം", english: "Malayalam", script: "Malayalam", also: ["मलयालम"] },
  pa: { label: "ਪੰਜਾਬੀ", english: "Punjabi", script: "Gurmukhi", also: ["पंजाबी", "panjabi"] },
  or: { label: "ଓଡ଼ିଆ", english: "Odia", script: "Oriya", also: ["oriya", "ओड़िया", "उड़िया"] },
  ur: { label: "اردو", english: "Urdu", script: "Arabic", also: ["उर्दू"] },
  as: { label: "অসমীয়া", english: "Assamese", script: "Bengali", also: ["असमिया"] },
  ne: { label: "नेपाली", english: "Nepali", script: "Devanagari" },
  sa: { label: "संस्कृतम्", english: "Sanskrit", script: "Devanagari", also: ["संस्कृत"] },
  mai: { label: "मैथिली", english: "Maithili", script: "Devanagari" },
  kok: { label: "कोंकणी", english: "Konkani", script: "Devanagari" },
  sd: { label: "سنڌي", english: "Sindhi", script: "Arabic", also: ["सिंधी", "सिन्धी"] },
  ks: { label: "کٲشُر", english: "Kashmiri", script: "Arabic", also: ["कश्मीरी"] },
  doi: { label: "डोगरी", english: "Dogri", script: "Devanagari" },
  brx: { label: "बर'", english: "Bodo", script: "Devanagari", also: ["बोडो", "बड़ो"] },
  mni: { label: "ꯃꯤꯇꯩ ꯂꯣꯟ", english: "Manipuri", script: "Meetei_Mayek", also: ["meitei", "मणिपुरी"] },
  sat: { label: "ᱥᱟᱱᱛᱟᱲᱤ", english: "Santali", script: "Ol_Chiki", also: ["santhali", "संताली", "संथाली"] },
  ja: { label: "日本語", english: "Japanese", script: "Hiragana" },
};
export const BOT_LANGUAGES = Object.keys(LANGUAGES) as BotLanguage[];

/** What people can choose, as in the chat on the site: these and "Auto", the language of each question (user, 2026-12-30). */
export const LISTED_LANGUAGES: BotLanguage[] = LANGUAGE_CODES;

export const startQuestions = (code: BotLanguage): string[] => (code in ANSWER_LANGUAGES ? ANSWER_LANGUAGES[code as keyof typeof ANSWER_LANGUAGES].questions : (texts[code] as { questions?: string[] }).questions ?? []);

/** Offered under every answer; choosing it or writing "language" brings the list of languages. */
export const LANGUAGE_CHOICE: Choice = { id: "Language", title: "🌐 भाषा / Language" };

/** The hint under numbered choices. */
export const numberHint = (code: BotLanguage) => `_${texts[code].number}_`;

/**
 * The choice whose number was written: "2", "2.", "(2)", "no 2", "नंबर 2", "2️⃣", in the digits of any language. Only for a
 * message that says nothing else. 0 when it is something else.
 */
export function numberIn(said: string): number {
  const text = said.normalize("NFKC").toLowerCase().replace(/[\u{FE0F}\u{20E3}\u{200B}-\u{200F}]/gu, "").replace(/\p{Nd}/gu, digit);
  return Number(/^[\s(#]*(?:(?:no|number|option|नंबर|नम्बर|विकल्प)[\s.:#]*)?(\d{1,2})[\s.):।]*$/u.exec(text)?.[1] ?? 0);
}
/** Unicode keeps the ten digits of a script together, from zero to nine. */
const digit = (d: string) => {
  const code = d.codePointAt(0)!;
  let value = 0;
  while (value < 9 && /\p{Nd}/u.test(String.fromCodePoint(code - value - 1))) value++;
  return String(value);
};

const letters = (code: BotLanguage) => (code === "ja" ? /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/gu : new RegExp(`\\p{Script=${LANGUAGES[code].script}}`, "gu"));

/** What src/lib/ask.ts needs to answer in a language. */
export const answerIn = (code: BotLanguage) => {
  const known = code in ANSWER_LANGUAGES ? ANSWER_LANGUAGES[code as keyof typeof ANSWER_LANGUAGES] : undefined;
  return { name: known?.name ?? `${LANGUAGES[code].english} (${LANGUAGES[code].script.replace("_", " ")} script)`, guru: known?.guru, letters: letters(code) };
};

const SCRIPTS = BOT_LANGUAGES.filter((code, i) => code !== "en" && BOT_LANGUAGES.findIndex((c) => LANGUAGES[c].script === LANGUAGES[code].script) === i).map((code) => [code, letters(code)] as const);
/** The language of a text by its letters: of languages that share a script, the one with the most speakers. */
export const languageOf = (text: string): BotLanguage => SCRIPTS.find(([, script]) => text.search(script) >= 0)?.[0] ?? "en";

const clean = (text: string) => text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
const NAMES = new Map(BOT_LANGUAGES.flatMap((code) => [LANGUAGES[code].label, LANGUAGES[code].english, ...(LANGUAGES[code].also ?? [])].map((n) => [clean(n), code] as const)));

/** The language someone names, or "list" when they ask for the list or name one that is not in it. Only for a message that says nothing else. */
export function languageAsked(said: string): BotLanguage | "auto" | "list" | null {
  const text = clean(said);
  if (/^(auto|automatic|ऑटो)$/.test(text)) return "auto";
  if (/^(please )?(change |select |choose )?(the |my )?(भाषा|language|languages|bhasha)( language)?( बदलें| बदलो| बदलिए| change| badlo| badlen)?$/.test(text)) return "list";
  const name = text.replace(/^(change (the )?language to|please|in|speak|reply in|answer in) /, "").replace(/ (language|please|me|mein|में)$/, "");
  const code = NAMES.get(name);
  return code ? (LISTED_LANGUAGES.includes(code) ? code : "list") : null;
}
