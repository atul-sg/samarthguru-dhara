/**
 * The welcome a member gets on WhatsApp (src/lib/whatsapp-bot.ts): their photo, where they are on the sadhna path and what to
 * do next, as on the home screen of the members' app (member-pwa: lib/sadhna-path.ts, lib/next-programs.ts). The member is
 * found in the CRM by the number they write from, which WhatsApp vouches for; nothing is ever shown for a typed number.
 *
 * WHATSAPP_PROFILE (server, read at runtime): "on" for everyone, or the only numbers that get it, separated by commas; empty
 * or "off" for nobody.
 */
import "server-only";
import content from "@/i18n/hi/content.json";
import ui from "@/i18n/hi/ui.json";
import welcome from "@/i18n/whatsapp-welcome.json";
import { makeTranslate } from "@/i18n/translate";
import { getUpcoming, type Program } from "@/lib/cal";
import { PATH_LEVELS } from "@/lib/content";
import { dateRange } from "@/lib/format";
import { crm } from "@/lib/guides";
import { MEMBER_LOGIN_URL } from "@/lib/site";
import { LANGUAGE_CHOICE, LANGUAGES, numberHint, type BotLanguage } from "@/lib/whatsapp-languages";
import { numberList, type Choice } from "@/lib/whatsapp-send";

type CrmProgram = { type?: string; title: string; level: string };
type CrmMember = {
  id: number; diaryNo: string; name: string; sanyasName: string; phone: string; country: string; status: string;
  completedCount: number; lastProgram: { title: string; endDate: string } | null; programsNotDone: CrmProgram[]; photoUrl: string | null;
};
type LevelZero = CrmProgram & { mandatory: boolean; mandatoryBefore: { title: string; level: number } | null };
type CrmNext = { highestLevel: { level: number } | null; nextLevel: number | null; nextProgram: CrmProgram | null; levelZeroNotDone: LevelZero[] };

/** Something to tap, and the same as text for people who don't get buttons. */
type Tappable = { text: string; plain: string; choices: Choice[] };
/**
 * `text` is the whole welcome, for when an answer with its own choices follows; `numbered` the same with its choices numbered,
 * in the order of next.choices. People who get buttons are sent `short`, without the suggestions, and then `next`: the
 * suggested programs to tap, each asking for its dates and rooms. `context` is the text without the person's name and diary number, and with
 * the levels they missed, kept for the questions that follow. The welcome is kept short on purpose.
 */
export type Profile = { photo: { url: string; caption: string } | null; text: string; numbered: string; short: string; next: Tappable; context: string; levelsDone: number[] };

/* ---- Its texts ---- */

type Text = keyof (typeof welcome)["en"];
/**
 * The welcome's own words in the languages of the bot (src/i18n/whatsapp-welcome.json). Those of English and Hindi were
 * written by hand; the others are machine translations from English (Google; Sarvam for Kashmiri, Bodo and Santali) that no
 * speaker has checked yet.
 */
const say = (lang: BotLanguage) => (key: Text, values: Record<string, string | number> = {}) =>
  welcome[lang][key].replace(/\{(\w+)\}/g, (all, name: string) => String(values[name] ?? all));
const usesDevanagari = (lang: BotLanguage) => LANGUAGES[lang].script === "Devanagari";
/** What `next` starts with, by which it is known if it comes back to us. */
export const NEXT_HEADINGS = Object.values(welcome).map((w) => `*${w.next}*`);

export function profilesFor(phone: string): boolean {
  const set = (process.env.WHATSAPP_PROFILE || "").trim().toLowerCase();
  if (set === "on") return true;
  return numberList(set).includes(phone);
}

/* ---- What was written ---- */

const bare = (text: string) => text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
const GREETING = /^(?:(?:hi+|hello+|hey+|helo|namaste|namaskar|namaskaram|pranam|jai (?:guru ?dev|osho|gurudev)|good (?:morning|afternoon|evening)|start|नमस्ते|नमस्कार|प्रणाम|हेलो|हैलो|हाय|जय गुरुदेव|जय ओशो|নমস্কার|নমস্তে|నమస్తే|నమస్కారం|வணக்கம்|નમસ્તે|નમસ્કાર|ನಮಸ್ಕಾರ|ನಮಸ್ತೆ|നമസ്കാരം|നമസ്തേ|ਨਮਸਤੇ|ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ|ନମସ୍କାର|नमस्कारम्|سلام|السلام علیکم|نمستے|こんにちは)(?: |$))+(?:ji|जी|sir|samarthguru|समर्थगुरु)?$/u;
const ASKS_PROFILE = /^(?:(?:show|send|see|open|what is|मेरी|मेरा|meri|mera) )*(?:my |me )*(?:profile|journey|sadhna path|sadhana path|progress|प्रोफ़ाइल|प्रोफाइल|साधना पथ|साधना यात्रा|प्रगति)(?: (?:please|dikhao|dikhaye|bhejo|दिखाओ|दिखाएँ|दिखाएं|भेजो|भेजें))?$/u;

export const isGreeting = (text: string) => GREETING.test(bare(text));
export const asksProfile = (text: string) => ASKS_PROFILE.test(bare(text));
/** The member chosen from the list of a shared number: "my profile 2" (a tapped name), or a bare "2" / "२" right after the list. */
export function choiceIn(text: string, afterList: boolean): number {
  const said = bare(text).replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966));
  return Number(/^(?:my profile|मेरी प्रोफ़?ाइल) ([1-9])$/u.exec(said)?.[1] ?? (afterList && /^[1-9]$/.test(said) ? said : 0));
}

/* ---- Finding the member ---- */

/** Whether a phone field such as "98765 43210 / +1 416 555 0100" holds this full number (country code first). */
function holds(field: string, country: string, phone: string): boolean {
  const india = !country.trim() || /^(india|in|bharat)$/i.test(country.trim());
  return field.split(/[/,;]|\bor\b/).some((part) => {
    const digits = part.replace(/\D/g, "");
    if (/^\s*(\+|00)/.test(part)) return digits.replace(/^00/, "") === phone;
    if (digits === phone) return true;
    const local = digits.replace(/^0+/, "");
    if (/^[6-9]\d{9}$/.test(local) && india) return `91${local}` === phone;
    // Abroad, written without the country code.
    return !india && !phone.startsWith("91") && local.length >= 8 && phone.endsWith(local) && phone.length - local.length <= 3;
  });
}

/** Never greeted: the office notes these in the name or the diary number. */
const GONE = /expel|death|deceased|suspend/i;

/** The members this number belongs to (a family can share one). Throws when the CRM can't be read. */
export async function membersByPhone(phone: string): Promise<CrmMember[]> {
  const local = phone.slice(-10);
  // The CRM looks for the digits as they were typed: with and without the usual space.
  const lists = await Promise.all([local, `${local.slice(0, 5)} ${local.slice(5)}`].map(async (typed) => {
    const { ok, status, json } = await crm(`/api/v1/members?${new URLSearchParams({ phone: typed, limit: "20", types: "SAMADHI" })}`, { timeout: 10_000 });
    if (!ok) throw new Error(`the CRM answered ${status}`);
    return (json.members as CrmMember[]) || [];
  }));
  const found = new Map(lists.flat().map((m) => [m.id, m]));
  return [...found.values()]
    .filter((m) => m.status === "ACTIVE" && !GONE.test(`${m.name} ${m.diaryNo}`) && holds(m.phone || "", m.country || "", phone))
    .sort((a, b) => a.id - b.id)
    .slice(0, 9);
}

/** As the CRM has it, without office notes such as "(SENIOR CITIZEN)" and WhatsApp's own marks. */
export function nameOf(m: CrmMember): string {
  const clean = (v: string) => (v || "").split("(")[0].replace(/[*_~`]/g, "").replace(/\s+/g, " ").replace(/[\s/,;:-]+$/, "").trim();
  const name = (clean(m.sanyasName) || clean(m.name)).replace(/\s+ji$/i, "");
  return /[a-z]/.test(name) ? name : name.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());
}

/** The diary number as the CRM has it, without brackets and WhatsApp's own marks. */
export const diaryOf = (m: CrmMember) => String(m.diaryNo ?? "").replace(/[()*_~`]/g, "").replace(/\s+/g, " ").trim();
/** "Ram Kumar ji (1234)": the diary number goes after the polite word that follows the name in this language. */
const addressed = (key: "hello" | "welcome", lang: BotLanguage, name: string, diary: string) =>
  welcome[lang][key].replace(/\{name\}[^,،、!！]*/, (named) => `${named.replace("{name}", () => name)}${diary ? ` (${diary})` : ""}`);
/** The line that begins an answer to a member: "🙏 Ram Kumar ji (1234),". */
export const byName = (name: string, diary: string, lang: BotLanguage) => `🙏 ${addressed("hello", lang, name, diary)}`;

/* ---- Programs and dates ---- */

/** The CRM and the calendar write names differently ("Sid" / "Siddharth", "Ananda" / "Anand"). As in the members' app. */
const SAME_AS: Record<string, string> = {
  special: "spl", sp: "spl", sid: "siddharth", mindfullness: "mindfulness", nirvan: "nirvaan", one: "1", two: "2", three: "3",
  maitri: "maitry", yog: "yoga", sidhha: "siddha", samridhi: "samriddhi", right: "rt", chkitsa: "chikitsa", ananda: "anand",
};
const programKey = (title: string) =>
  title.toLowerCase().replace(/\((e|eng|english|hindi|h|t)\)|[-\s](e|eng)\s*$/g, " ").split(/[^a-z0-9]+/).filter(Boolean).map((w) => SAME_AS[w] ?? w).join("");

/** The levels that lead to an Enlightenment. */
const MILESTONES = [9, 12, 13, 14, 26];
const TOP = PATH_LEVELS.length;
const hindi = makeTranslate(ui, content);
const titleCase = (t: string) => (/[a-z]/.test(t) ? t : t.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase()));

type Dated = { title: string; online?: Program; ashram?: Program };

/** The earliest date of each kind, one that can be booked before one that cannot (as in the app); null without any date. */
function dated(title: string, programs: Program[], today: string): Dated | null {
  const all = programs.filter((p) => p.start_date >= today && programKey(p.title) === programKey(title));
  const first = (mode: Program["mode"]) => all.find((p) => p.mode === mode && p.booking_url) ?? all.find((p) => p.mode === mode);
  const [online, ashram] = [first("Online"), first("Residential")];
  return online || ashram ? { title: titleCase((online ?? ashram)!.title), online, ashram } : null;
}
const starts = (d: Dated) => [d.online?.start_date, d.ashram?.start_date].filter(Boolean).sort()[0] ?? "9999";

/* ---- Writing it ---- */

/** The member's welcome. Throws when the CRM can't be read. */
export async function profileOf(m: CrmMember, lang: BotLanguage): Promise<Profile> {
  const [reply, { programs, today }] = await Promise.all([crm(`/api/v1/programs/next?id=${m.id}`, { timeout: 10_000 }), getUpcoming(365)]);
  if (!reply.ok) throw new Error(`the CRM answered ${reply.status}`);
  const next = reply.json as unknown as CrmNext;
  const w = say(lang);
  // Names of programs and places, and dates: in Hindi for the languages in its letters, as the calendar has them for the others.
  const t = usesDevanagari(lang) ? hindi : (x: string) => x;
  const levelName = (n: number) => t(PATH_LEVELS[n - 1].name);
  const levelAt = (n: number) => `${w("levelOf", { n, top: TOP })} · ${levelName(n)}`;

  const current = Math.min(next.highestLevel?.level ?? 0, TOP);
  const notDone = new Set(m.programsNotDone.map((p) => Number(p.level)));
  const missed = PATH_LEVELS.filter((l) => l.n < current && notDone.has(l.n)).map((l) => l.n);
  const milestone = MILESTONES.find((n) => n > current);
  const name = nameOf(m);

  const journey: string[] = [];
  if (current) {
    const filled = Math.max(1, Math.round((current / TOP) * 10));
    journey.push(
      `${"🟠".repeat(filled)}${"⚪".repeat(10 - filled)}`,
      `📍 ${w("here")}: *${levelAt(current)}*`,
    );
  } else {
    journey.push(`📍 ${w("start")}: *${levelAt(1)}*`);
  }
  if (m.completedCount) journey.push(`✅ ${w("done")}: ${m.completedCount}`);
  if (m.lastProgram?.title) {
    const when = m.lastProgram.endDate ? ` (${t(dateRange(m.lastProgram.endDate))})` : "";
    journey.push(`🕉️ ${w("last")}: ${t(titleCase(m.lastProgram.title))}${when}`);
  }
  if (milestone) journey.push(`⭐ ${w("milestone")}: ${w(`milestone${milestone}` as Text)} (${w("levelOf", { n: milestone, top: TOP })})`);

  const row = (p: Program | undefined) =>
    p ? [`   • ${p.mode === "Online" ? w("online") : t(p.venue)}: ${t(dateRange(p.start_date, p.end_date))}${p.booking_url ? `\n     ${p.booking_url}` : ""}`] : [];
  const choices: Choice[] = [];
  /** A row to tap: the program, its first dates, and the question that a tap asks (of Claude, which answers in the person's language). */
  const offer = (title: string, d: Dated) => {
    const dates = [d.online, d.ashram].flatMap((p) => (p ? [`${w(p.mode === "Online" ? "online" : "residential")} ${t(dateRange(p.start_date, p.end_date)).replace(/ \d{4}$/, "")}`] : []));
    choices.push({ id: lang === "hi" ? `${t(title)} की तिथियाँ, कमरे और बुकिंग बताएँ` : `Tell me the dates, rooms and booking for ${title}`, title: t(title), description: dates.join(" · ") });
  };
  /** A suggestion on a line of its own, and the same with its dates and booking addresses for people who can't tap. */
  const item = (label: string, title: string, d: Dated | null) => {
    const line = `${label}: *${t(title)}*`;
    const full = [line, ...(d ? [...row(d.online), ...row(d.ashram)] : [`   • ${w("noDates")}`])].join("\n");
    return { line, full, numbered: d ? `${choices.length}. ${full}` : full }; // called right after offer(d)
  };

  // The same three as in the app: the next level, the program needed soonest for a higher level, one more that suits anyone.
  const steps: { line: string; full: string; numbered: string }[] = [];
  if (next.nextLevel && next.nextProgram) {
    const d = dated(next.nextProgram.title, programs, today);
    if (d) offer(d.title, d);
    steps.push(item(`⬆️ ${w("nextLevel")} (${next.nextLevel})`, next.nextLevel <= TOP ? PATH_LEVELS[next.nextLevel - 1].name : titleCase(next.nextProgram.title), d));
  }
  const zero = next.levelZeroNotDone.flatMap((p) => {
    const d = dated(p.title, programs, today);
    return d ? [{ p, d }] : [];
  });
  const before = (p: LevelZero) => p.mandatoryBefore?.level ?? 99;
  const needed = zero.filter((x) => x.p.mandatory).sort((a, b) => before(a.p) - before(b.p) || starts(a.d).localeCompare(starts(b.d)))[0];
  if (needed) {
    offer(needed.d.title, needed.d);
    steps.push(item(`★ ${w("needed")}`, needed.d.title, needed.d));
  }
  const plainKey = (title: string) => programKey(title).replace(/^spl/, ""); // "Spl Mangal Pragya" is no second suggestion
  const other = zero.filter((x) => !needed || plainKey(x.p.title) !== plainKey(needed.p.title)).sort((a, b) => starts(a.d).localeCompare(starts(b.d)))[0];
  if (other) {
    offer(other.d.title, other.d);
    steps.push(item(`✨ ${w("other")}`, other.d.title, other.d));
  }
  choices.push({
    id: lang === "hi" ? "आध्यात्मिक मार्गदर्शक के साथ व्यक्तिगत परामर्श के बारे में बताएँ" : "Tell me about a one-to-one hour with a Spiritual Guide",
    title: w("guide"),
    description: w("guideText"),
  });
  const guideAt = choices.push(LANGUAGE_CHOICE) - 1;

  const path = journey.join("\n");
  const heading = `*${w("next")}*`;
  const suggestions = steps.length ? `${heading}\n${steps.map((x) => x.full).join("\n")}` : "";
  const numbered = [heading, ...steps.map((x) => x.numbered), `${guideAt}. ${w("guide")}`, `${guideAt + 1}. ${LANGUAGE_CHOICE.title}`, "", numberHint(lang)].join("\n");
  const gaps = missed.length ? `◻️ ${w("missed")}: ${missed.map((n) => `${n} ${levelName(n)}`).join(", ")}` : "";
  const hello = `🙏 *${addressed("welcome", lang, name, diaryOf(m))}*`;
  const join = (...parts: string[]) => parts.filter(Boolean).join("\n\n");
  return {
    photo: m.photoUrl?.startsWith("https://") ? { url: m.photoUrl, caption: current ? `${name}\n${levelAt(current)}` : name } : null,
    text: join(hello, path, suggestions, `📱 ${MEMBER_LOGIN_URL}`),
    numbered: join(hello, path, numbered, `📱 ${MEMBER_LOGIN_URL}`),
    short: join(hello, path, `📱 ${MEMBER_LOGIN_URL}`),
    next: {
      text: join([heading, ...steps.map((x) => x.line)].join("\n"), `👇 ${w("tap")}`),
      plain: numbered,
      choices,
    },
    context: join(path, gaps, suggestions),
    levelsDone: PATH_LEVELS.filter((l) => l.n <= current && !notDone.has(l.n)).map((l) => l.n),
  };
}

/** A member's own record for Claude (src/lib/member-tools.ts), in English: no name, no number. Throws when the CRM can't be read. */
export async function recordOf(m: CrmMember): Promise<string> {
  const { context, levelsDone } = await profileOf(m, "en");
  return `${context}\n\nLevels done: ${levelsDone.map((n) => `${n} ${PATH_LEVELS[n - 1].name}`).join(", ") || "none"}\nMembers' app (all programs done, bookings): ${MEMBER_LOGIN_URL}`;
}

/** The words that bring the profile again (asksProfile). */
const myProfile = (lang: BotLanguage) => (usesDevanagari(lang) ? "मेरी प्रोफ़ाइल" : "my profile");

/** For a number that several members share: whose profile is it to be? */
export function familyMessage(members: CrmMember[], lang: BotLanguage): Tappable {
  const w = say(lang);
  const names = members.map((m, i) => `${i + 1}. ${nameOf(m)}`);
  const start = `🙏 *${w("dhara")}*\n\n${w("family")}`;
  return {
    text: `${start} ${w("familyTap")}`,
    plain: `${start}\n${names.join("\n")}\n\n${w("familySend")}`,
    choices: names.map((title, i) => ({ id: `${myProfile(lang)} ${i + 1}`, title })),
  };
}
