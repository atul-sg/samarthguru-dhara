/**
 * All programs of a month, for "give program list in January", in the chat on the site, in the members' app and on WhatsApp.
 * Claude does not write it: it gave five programs one time and forty the next, and left some out (user, 2027-01-02). It comes
 * straight from the live calendar, so it is the same everywhere. A question that says anything more than a month, a place
 * and "programs" (a program's name, a city, two months) is for Claude.
 * The Tamil, Telugu and Japanese words have not been checked by a speaker yet.
 */
import "server-only";
import { getUpcoming, type Program } from "@/lib/cal";
import { isoDay, parseDay, todayIso } from "@/lib/format";
import { hindi, menuLanguage, MENU, MENU_CHOICE, placeOf, plain, PLACES, type MenuLanguage, type Place } from "@/lib/whatsapp-menu";
import type { BotLanguage } from "@/lib/whatsapp-languages";
import type { Choice } from "@/lib/whatsapp-send";

/** January to December, each with the ways people write it. */
const MONTHS = [
  "january jan janaury januray janvari janwari जनवरी जन ஜனவரி జనవరి",
  "february feb febuary feburary farvari farwari फरवरी फ़रवरी பிப்ரவரி ఫిబ్రవరి",
  "march mar मार्च மார்ச் మార్చి",
  "april apr aprail अप्रैल अप्रेल ஏப்ரல் ఏప్రిల్",
  "may mai मई மே మే",
  "june jun जून ஜூன் జూన్",
  "july jul julai जुलाई ஜூலை జూలై",
  "august aug agast अगस्त ஆகஸ்ட் ఆగస్టు",
  "september sep sept sitambar सितंबर सितम्बर செப்டம்பர் సెప్టెంబర్",
  "october oct aktubar अक्टूबर अक्तूबर அக்டோபர் అక్టోబర్",
  "november nov navambar नवंबर नवम्बर நவம்பர் నవంబర్",
  "december dec disambar दिसंबर दिसम्बर டிசம்பர் డిసెంబర్",
].map((words) => plain(words).split(" "));
/** Tamil and Telugu write "in" at the end of the month: ஜனவரியில். */
const withEnding = (token: string, month: string) => month.length > 3 && /[\p{Script=Tamil}\p{Script=Telugu}]/u.test(month) && token.startsWith(month.replace(/\p{M}$/u, ""));

const set = (words: string) => new Set(plain(words).split(" "));
const PROGRAM = set("program programs programme programmes progam progams prog course courses retreat retreats shivir event events schedule schedules calendar karyakram karyakrams karyakramon कार्यक्रम कार्यक्रमों कार्यक्रमो प्रोग्राम प्रोग्राम्स प्रोग्रामों शिविर शिविरों கோர்ஸ் நிகழ்ச்சி நிகழ்ச்சிகள் நிகழ்ச்சிகளின் கார்யக்ரமம் కార్యక్రమం కార్యక్రమాలు కార్యక్రమాల ప్రోగ్రామ్ ప్రోగ్రామ్స్");
const FILLER = set(`give me us show tell send share get see know please pls plz kindly the a an of for in on at during all any every list lists full complete whole entire month months date dates what which are is there upcoming coming
  held happening available planned scheduled do does you your have can could will be want need like i we to and with about details detail ji sir namaste hello hi samarthguru dhara
  ki ke ka ko me mein mai men hai hain ho kya kaun kaunse kaun konse si se sabhi sab saare sare suchi soochi list do de dijiye dijie batao bataye bataiye batayen dikhao chahiye mujhe hone wale mahine maah
  की के का को में मे है हैं हो क्या कौन कौनसे कौनसा से सा सी सभी सब सारे सूची लिस्ट दो दें दे दीजिए दीजिये बताओ बताएं बताएँ बताइए बताइये दिखाओ दिखाएं दिखाएँ चाहिए मुझे हमें कृपया होने वाले महीने माह तिथियाँ तिथियां तारीख तारीखें आगामी पूरी नमस्ते जी
  பட்டியல் பட்டியலை மாத மாதம் மாதத்தில் அனைத்து எல்லா என்ன தருக தாருங்கள் சொல்லுங்கள் காட்டுங்கள் உள்ள జాబితా నెల నెలలో అన్ని ఏమిటి ఇవ్వండి చెప్పండి చూపించండి ఉన్న`);
/** "residential" is every ashram. */
const WHERE: [Set<string>, readonly Place[]][] = [
  [set("online zoom ऑनलाइन ஆன்லைன் ఆన్‌లైన్"), ["online"]],
  [set("murthal मुरथल முர்தல் ముర్తల్"), ["murthal"]],
  [set("residential offline ashram ashrams आश्रम आश्रमों ऑफलाइन आवासीय"), ["murthal", "others"]],
];
const THIS = set("this current is इस वर्तमान");
const NEXT = set("next agle अगले अगला");

export type MonthAsked = { year: number; month: number; places: readonly Place[]; language: MenuLanguage };

function languageOf(text: string): MenuLanguage {
  for (const [language, letters] of [["hi", /\p{Script=Devanagari}/u], ["ta", /\p{Script=Tamil}/u], ["te", /\p{Script=Telugu}/u], ["ja", /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u]] as const) if (letters.test(text)) return language;
  return "en";
}

/** The month whose programs someone asks for; undefined when they ask for anything else or more. */
export function monthAsked(said: string): MonthAsked | undefined {
  const now = parseDay(todayIso())!;
  const language = languageOf(said);
  let month: number | undefined;
  let year: number | undefined;
  let places: readonly Place[] | undefined;
  let program = false;
  // Japanese has no spaces between words.
  const japanese = /^(?:(20\d\d)年)?(\d{1,2})月の?(オンライン)?(?:の)?(?:プログラム|コース|日程|予定)(?:の)?(?:一覧|リスト|日程|予定)?(?:を?(?:教えて(?:ください)?|見せて(?:ください)?|ください))?$/.exec(plain(said).replace(/ /g, ""));
  if (japanese) {
    program = true;
    year = japanese[1] ? Number(japanese[1]) : undefined;
    month = Number(japanese[2]) - 1;
    if (japanese[3]) places = ["online"];
  } else {
    const tokens = plain(said).split(" ");
    if (tokens.length > 25) return undefined;
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const [near, far] = [THIS.has(token), NEXT.has(token)];
      const monthWord = /^(?:month|months|mahine|maah|महीने|माह)$/.test(tokens[i + 1] ?? "");
      const named = MONTHS.findIndex((words) => words.some((w) => w === token || withEnding(token, w)));
      let found: number | undefined;
      if ((near || far) && monthWord) {
        const then = new Date(now.getFullYear(), now.getMonth() + (far ? 1 : 0), 1);
        found = then.getMonth();
        year = then.getFullYear();
        i++;
      } else if (named >= 0) {
        // "Which program may I do", and the Hindi "mai" (in).
        if ((token === "may" && /\b(?:i|we)\b/.test(said.toLowerCase())) || (token === "mai" && month !== undefined)) continue;
        found = named;
      } else if (/^20\d\d$/.test(token)) year = Number(token);
      else if (PROGRAM.has(token)) program = true;
      else {
        const where = WHERE.find(([words]) => words.has(token))?.[1];
        // "online and Murthal": Claude reads it better.
        if (where && places && places !== where && !where.includes(places[0]) && !places.includes(where[0])) return undefined;
        if (where) places = places && places.length < where.length ? places : where;
        else if (!FILLER.has(token) && !near && !far) return undefined;
      }
      if (found !== undefined) {
        if (month !== undefined && month !== found) return undefined;
        month = found;
      }
    }
  }
  if (month === undefined || month < 0 || month > 11 || !program) return undefined;
  year ??= now.getFullYear() + (month < now.getMonth() ? 1 : 0);
  const ahead = (year - now.getFullYear()) * 12 + month - now.getMonth();
  // Further ahead than the calendar is read.
  if (ahead < 0 || ahead > 11) return undefined;
  return { year, month, places: places ?? PLACES, language };
}

const TEXT: Record<MenuLanguage, { title: string; book: string }> = {
  hi: { title: "{month} के कार्यक्रम", book: "कमरे, शुल्क और बुकिंग लिंक के लिए कार्यक्रम का नाम और तिथि लिखें।" },
  en: { title: "Programs in {month}", book: "For rooms, contribution and the booking link, write the program's name and date." },
  ta: { title: "{month} நிகழ்ச்சிகள்", book: "அறைகள், கட்டணம், முன்பதிவு இணைப்புக்கு நிகழ்ச்சியின் பெயரையும் தேதியையும் எழுதவும்." },
  te: { title: "{month} కార్యక్రమాలు", book: "గదులు, ధర, బుకింగ్ లింక్ కోసం కార్యక్రమం పేరు, తేదీ రాయండి." },
  ja: { title: "{month}のプログラム", book: "部屋、料金、予約リンクは、プログラム名と日程を書いてお尋ねください。" },
};
const ICON: Record<Place, string> = { murthal: "🏡", online: "💻", others: "📍" };
const SHORT_DAYS = 7;

/** "4-6, 25-27 Jan", and "30 Jan-1 Feb" for a date that runs over the month's end. */
function datesOf(programs: Program[], month: number, lang: MenuLanguage): string {
  const nameOf = (m: number) => new Intl.DateTimeFormat(lang, { month: lang === "en" ? "short" : "long" }).format(new Date(2027, m, 15));
  const day = (d: Date, withMonth: boolean) => (lang === "ja" ? `${withMonth ? nameOf(d.getMonth()) : ""}${d.getDate()}日` : `${d.getDate()}${withMonth ? ` ${nameOf(d.getMonth())}` : ""}`);
  const dates = programs.map((p) => {
    const start = parseDay(p.start_date)!;
    const end = parseDay(p.end_date) ?? start;
    const within = start.getMonth() === month && end.getMonth() === month;
    const text = isoDay(start) === isoDay(end) ? day(start, !within) : `${day(start, !within)}-${day(end, !within)}`;
    return { within, text };
  });
  // The month is said once, after the last date (in Japanese before the first).
  const at = lang === "ja" ? dates.findIndex((d) => d.within) : dates.findLastIndex((d) => d.within);
  return dates.map((d, i) => (i !== at ? d.text : lang === "ja" ? `${nameOf(month)}${d.text}` : `${d.text} ${nameOf(month)}`)).join(", ");
}

/**
 * Every program of the month that can still be joined from its start, each once with all its dates: a text for each kind of
 * place, then what to do next. In WhatsApp's marks. `programsPage`: where all programs are. Never throws.
 */
export async function monthList({ year, month, places }: MonthAsked, language: BotLanguage, programsPage: string): Promise<{ parts: string[]; text: string; choices: Choice[] }> {
  const lang = menuLanguage(language);
  const m = MENU[lang];
  const t = lang === "hi" ? hindi : (x: string) => x;
  const choices: Choice[] = [...places.map((place) => ({ id: m[place], title: m[place] })), MENU_CHOICE];
  const { ok, programs, today } = await getUpcoming(400);
  const [first, last] = [isoDay(new Date(year, month, 1)), isoDay(new Date(year, month + 1, 0))];
  const inMonth = programs.filter(
    (p) => p.start_date >= today && p.start_date <= last && (p.start_date >= first || (p.end_date >= first && parseDay(p.end_date)!.getTime() - parseDay(p.start_date)!.getTime() < SHORT_DAYS * 86_400_000)),
  );
  const heading = `🗓️ *${TEXT[lang].title.replace("{month}", new Intl.DateTimeFormat(lang, { month: "long", year: "numeric" }).format(new Date(year, month, 15)))}*`;
  const parts = PLACES_IN_ORDER.filter((place) => places.includes(place)).flatMap((place) => {
    const groups = new Map<string, Program[]>();
    for (const p of inMonth.filter((x) => placeOf(x) === place).sort((a, b) => a.start_date.localeCompare(b.start_date))) {
      const key = plain(`${p.title} ${place === "others" ? p.venue : place === "online" ? p.fee_text : ""}`);
      groups.set(key, [...(groups.get(key) ?? []), p]);
    }
    if (!groups.size) return [];
    const lines = [...groups.values()].map((same) => {
      const [p] = same;
      const more = place === "others" ? t(p.venue) : place === "online" ? t(p.fee_text) : "";
      return `• ${t(p.title)}: ${datesOf(same, month, lang)}${more ? ` · ${more}` : ""}`;
    });
    return [`${ICON[place]} *${m[place]}*\n\n${lines.join("\n")}`];
  });
  if (!parts.length) return { parts: [], text: `${heading}\n\n${ok ? m.none : m.down}\n${m.all}: ${programsPage}`, choices };
  return { parts: [`${heading}\n\n${parts[0]}`, ...parts.slice(1)], text: `${TEXT[lang].book}\n${m.all}: ${programsPage}`, choices };
}
const PLACES_IN_ORDER: readonly Place[] = ["murthal", "online", "others"];
