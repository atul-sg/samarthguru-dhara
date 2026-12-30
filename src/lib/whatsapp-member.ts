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
import { makeTranslate } from "@/i18n/translate";
import { getUpcoming, type Program } from "@/lib/cal";
import { PATH_LEVELS } from "@/lib/content";
import { dateRange } from "@/lib/format";
import { crm } from "@/lib/guides";
import { STAGES } from "@/lib/sadhna";
import { MEMBER_LOGIN_URL } from "@/lib/site";
import { numberList, type Choice } from "@/lib/whatsapp-send";

type Lang = "en" | "hi";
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
 * `text` is the whole welcome. For people who get buttons it is `short`, without the booking addresses, followed by `next`:
 * the suggested programs to tap, each asking for its dates and rooms. `context` is the text without the person's name, kept
 * for the questions that follow.
 */
export type Profile = { photo: { url: string; caption: string } | null; text: string; short: string; next: Tappable; context: string };
/** The first words of `next`, by which it is known if it comes back to us. */
export const NEXT_HEADINGS = ["👇 Tap a program", "👇 कार्यक्रम चुनें"];

export function profilesFor(phone: string): boolean {
  const set = (process.env.WHATSAPP_PROFILE || "").trim().toLowerCase();
  if (set === "on") return true;
  return numberList(set).includes(phone);
}

/* ---- What was written ---- */

const bare = (text: string) => text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
const GREETING = /^(?:(?:hi+|hello+|hey+|helo|namaste|namaskar|namaskaram|pranam|jai (?:guru ?dev|osho|gurudev)|good (?:morning|afternoon|evening)|start|नमस्ते|नमस्कार|प्रणाम|हेलो|हैलो|हाय|जय गुरुदेव|जय ओशो)(?: |$))+(?:ji|जी|sir|samarthguru|समर्थगुरु)?$/u;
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
function nameOf(m: CrmMember): string {
  const clean = (v: string) => (v || "").split("(")[0].replace(/[*_~`]/g, "").replace(/\s+/g, " ").replace(/[\s/,;:-]+$/, "").trim();
  const name = (clean(m.sanyasName) || clean(m.name)).replace(/\s+ji$/i, "");
  return /[a-z]/.test(name) ? name : name.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());
}

/* ---- Programs and dates ---- */

/** The CRM and the calendar write names differently ("Sid" / "Siddharth", "Ananda" / "Anand"). As in the members' app. */
const SAME_AS: Record<string, string> = {
  special: "spl", sp: "spl", sid: "siddharth", mindfullness: "mindfulness", nirvan: "nirvaan", one: "1", two: "2", three: "3",
  maitri: "maitry", yog: "yoga", sidhha: "siddha", samridhi: "samriddhi", right: "rt", chkitsa: "chikitsa", ananda: "anand",
};
const programKey = (title: string) =>
  title.toLowerCase().replace(/\((e|eng|english|hindi|h|t)\)|[-\s](e|eng)\s*$/g, " ").split(/[^a-z0-9]+/).filter(Boolean).map((w) => SAME_AS[w] ?? w).join("");

const MILESTONES: Record<number, string> = { 9: "First Enlightenment", 12: "Second Enlightenment", 13: "Third Enlightenment", 14: "Fourth Enlightenment", 26: "Fifth Enlightenment" };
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
export async function profileOf(m: CrmMember, lang: Lang): Promise<Profile> {
  const [reply, { programs, today }] = await Promise.all([crm(`/api/v1/programs/next?id=${m.id}`, { timeout: 10_000 }), getUpcoming(365)]);
  if (!reply.ok) throw new Error(`the CRM answered ${reply.status}`);
  const next = reply.json as unknown as CrmNext;
  const t = lang === "hi" ? hindi : (x: string) => x;
  const L = (en: string, hi: string) => (lang === "hi" ? hi : en);
  const levelName = (n: number) => t(PATH_LEVELS[n - 1].name);

  const current = Math.min(next.highestLevel?.level ?? 0, TOP);
  const notDone = new Set(m.programsNotDone.map((p) => Number(p.level)));
  const missed = PATH_LEVELS.filter((l) => l.n < current && notDone.has(l.n)).map((l) => l.n);
  const milestone = Object.keys(MILESTONES).map(Number).find((n) => n > current);
  const name = nameOf(m);

  const journey: string[] = [];
  if (current) {
    const stage = STAGES.find((s) => current >= s.from && current <= s.to)!;
    const filled = Math.max(1, Math.round((current / TOP) * 10));
    journey.push(
      `${"🟠".repeat(filled)}${"⚪".repeat(10 - filled)}`,
      L(`You are at *level ${current} of ${TOP}: ${levelName(current)}*.`, `आप ${TOP} में से *स्तर ${current}: ${levelName(current)}* पर हैं।`),
      `_${t(stage.name)}_: ${t(stage.grow)}`,
    );
  } else {
    journey.push(L(`Your path of ${TOP} levels starts with *level 1: ${levelName(1)}*.`, `${TOP} स्तरों का आपका पथ *स्तर 1: ${levelName(1)}* से शुरू होता है।`));
  }
  if (m.completedCount) journey.push(L(`✅ Programs done: ${m.completedCount}`, `✅ पूरे किए कार्यक्रम: ${m.completedCount}`));
  if (m.lastProgram?.title) {
    const when = m.lastProgram.endDate ? ` (${t(dateRange(m.lastProgram.endDate))})` : "";
    journey.push(`🕉️ ${L("Your last program", "आपका पिछला कार्यक्रम")}: ${t(titleCase(m.lastProgram.title))}${when}`);
  }
  if (missed.length) journey.push(`◻️ ${L("Earlier levels not on your record", "पहले के स्तर जो आपके रिकॉर्ड में नहीं हैं")}: ${missed.map((n) => `${n} ${levelName(n)}`).join(", ")}`);
  if (milestone) journey.push(`⭐ ${L("Next milestone", "अगला पड़ाव")}: ${t(MILESTONES[milestone])}, ${L(`at level ${milestone}, ${levelName(milestone)}`, `स्तर ${milestone}, ${levelName(milestone)} पर`)}`);

  const place = (p: Program) => (p.mode === "Online" ? L("Online", "ऑनलाइन") : t(p.venue));
  const row = (p: Program | undefined) => (p ? [`   • ${place(p)}: ${t(dateRange(p.start_date, p.end_date))}${p.booking_url ? `\n     ${L("Book", "बुक करें")}: ${p.booking_url}` : ""}`] : []);
  const choices: Choice[] = [];
  /** A row to tap: the program, its first dates, and the question that a tap asks. */
  const offer = (title: string, d: Dated) => {
    const dates = [d.online, d.ashram].flatMap((p) => (p ? [`${p.mode === "Online" ? L("Online", "ऑनलाइन") : L("Residential", "आवासीय")} ${t(dateRange(p.start_date, p.end_date)).replace(/ \d{4}$/, "")}`] : []));
    choices.push({ id: L(`Tell me the dates, rooms and booking for ${title}`, `${t(title)} की तिथियाँ, कमरे और बुकिंग बताएँ`), title: t(title), description: dates.join(" · ") });
  };
  const item = (label: string, title: string, d: Dated | null, note = "") =>
    [`${label}: *${t(title)}*${note}`, ...(d ? [...row(d.online), ...row(d.ashram)] : [`   • ${L("Dates will be announced", "तिथियाँ बाद में घोषित होंगी")}`])].join("\n");

  // The same three as in the app: the next level, the program needed soonest for a higher level, one more that suits anyone.
  const steps: string[] = [];
  if (next.nextLevel && next.nextProgram) {
    const d = dated(next.nextProgram.title, programs, today);
    if (d) offer(d.title, d);
    steps.push(item(`⬆️ ${L(`Your next level (${next.nextLevel})`, `आपका अगला स्तर (${next.nextLevel})`)}`, next.nextLevel <= TOP ? PATH_LEVELS[next.nextLevel - 1].name : titleCase(next.nextProgram.title), d));
  }
  const zero = next.levelZeroNotDone.flatMap((p) => {
    const d = dated(p.title, programs, today);
    return d ? [{ p, d }] : [];
  });
  const before = (p: LevelZero) => p.mandatoryBefore?.level ?? 99;
  const needed = zero.filter((x) => x.p.mandatory).sort((a, b) => before(a.p) - before(b.p) || starts(a.d).localeCompare(starts(b.d)))[0];
  if (needed) {
    const n = needed.p.mandatoryBefore!.level;
    const higher = n >= 1 && n <= TOP ? levelName(n) : t(titleCase(needed.p.mandatoryBefore!.title));
    offer(needed.d.title, needed.d);
    steps.push(item(`★ ${L("Needed for a higher level", "ऊँचे स्तर के लिए ज़रूरी")}`, needed.d.title, needed.d, L(` (before level ${n}, ${higher})`, ` (स्तर ${n}, ${higher} से पहले)`)));
  }
  const plainKey = (title: string) => programKey(title).replace(/^spl/, ""); // "Spl Mangal Pragya" is no second suggestion
  const other = zero.filter((x) => !needed || plainKey(x.p.title) !== plainKey(needed.p.title)).sort((a, b) => starts(a.d).localeCompare(starts(b.d)))[0];
  if (other) {
    offer(other.d.title, other.d);
    steps.push(item(`✨ ${L("A program for you", "आपके लिए एक कार्यक्रम")}`, other.d.title, other.d));
  }
  choices.push({
    id: L("Tell me about a one-to-one hour with a Spiritual Guide", "आध्यात्मिक मार्गदर्शक के साथ व्यक्तिगत परामर्श के बारे में बताएँ"),
    title: L("Spiritual Guide", "आध्यात्मिक मार्गदर्शक"),
    description: L("An hour alone with a senior Acharya on Zoom", "वरिष्ठ आचार्य के साथ Zoom पर एक घंटा"),
  });

  const context = [
    `*${L("Your sadhna path", "आपका साधना पथ")}*\n${journey.join("\n")}`,
    ...(steps.length ? [`*${L("What to do next", "आगे क्या करें")}*\n${steps.join("\n\n")}\n\n_${L("Please ignore this if you have already booked.", "यदि आप पहले ही बुक कर चुके हैं तो इसे छोड़ दें।")}_`] : []),
  ].join("\n\n");
  const text = [
    L(`🙏 *Welcome, ${name} ji!*\nIt is a joy to have you with us at Samarthguru Dhara.`, `🙏 *${name} जी, आपका स्वागत है!*\nसमर्थगुरु धारा में आपका साथ हमारे लिए आनंद की बात है।`),
    context,
    L(
      `Your whole path and your bookings are in the members' app: ${MEMBER_LOGIN_URL}\nYou can also ask me anything here about meditation or the programs. Write *my profile* to see this again.`,
      `आपका पूरा पथ और बुकिंग सदस्यों के ऐप में हैं: ${MEMBER_LOGIN_URL}\nध्यान या कार्यक्रमों के बारे में यहाँ मुझसे कुछ भी पूछ सकते हैं। इसे फिर देखने के लिए *मेरी प्रोफ़ाइल* लिखें।`,
    ),
  ].join("\n\n");
  const caption = current ? `${name}\n${L(`Level ${current} of ${TOP}`, `${TOP} में से स्तर ${current}`)} · ${levelName(current)}` : name;
  const heading = `${L(NEXT_HEADINGS[0], NEXT_HEADINGS[1])}${L(" to see its dates, rooms and booking.", ", उसकी तिथियाँ, कमरे और बुकिंग देखने के लिए।")}`;
  return {
    photo: m.photoUrl?.startsWith("https://") ? { url: m.photoUrl, caption } : null,
    text,
    short: text.replace(/\n {5}\S[^\n]*: https:\/\/\S+/g, ""),
    next: { text: heading, plain: `${L("Write the name of a program to see its dates, rooms and booking:", "तिथियाँ, कमरे और बुकिंग देखने के लिए कार्यक्रम का नाम लिखें:")}\n${choices.map((c) => `• ${c.title}${c.description ? ` (${c.description})` : ""}`).join("\n")}`, choices },
    context,
  };
}

/** For a number that several members share: whose profile is it to be? */
export function familyMessage(members: CrmMember[], lang: Lang): Tappable {
  const names = members.map((m, i) => `${i + 1}. ${nameOf(m)}`);
  const choices = names.map((title, i) => ({ id: lang === "hi" ? `मेरी प्रोफ़ाइल ${i + 1}` : `my profile ${i + 1}`, title }));
  return lang === "hi"
    ? {
        text: "🙏 *समर्थगुरु धारा में आपका स्वागत है!*\n\nयह नंबर एक से अधिक सदस्यों का है। अपनी प्रोफ़ाइल और साधना पथ देखने के लिए अपना नाम चुनें।",
        plain: `🙏 *समर्थगुरु धारा में आपका स्वागत है!*\n\nयह नंबर एक से अधिक सदस्यों का है:\n${names.join("\n")}\n\nअपनी प्रोफ़ाइल और साधना पथ देखने के लिए अपना क्रमांक भेजें, जैसे 1।`,
        choices,
      }
    : {
        text: "🙏 *Welcome to Samarthguru Dhara!*\n\nThis number belongs to more than one member. Tap your name to see your profile and your sadhna path.",
        plain: `🙏 *Welcome to Samarthguru Dhara!*\n\nThis number belongs to more than one member:\n${names.join("\n")}\n\nSend your number in the list, such as 1, to see your profile and your sadhna path.`,
        choices,
      };
}
