/**
 * The WhatsApp bot's own menu and program lists (src/lib/whatsapp-bot.ts), so that people can tap their way to a program
 * instead of typing. They are written here, not by Claude: at once, and straight from the live calendar. What a choice in
 * them sends is either one of MENU's own phrases, which opens the next list, or a question that Claude then answers.
 * In the languages of the site's chat; the Tamil, Telugu and Japanese texts have not been checked by a speaker yet.
 */
import "server-only";
import content from "@/i18n/hi/content.json";
import ui from "@/i18n/hi/ui.json";
import { makeTranslate } from "@/i18n/translate";
import { ASHRAMS } from "@/lib/content";
import { getUpcoming, type Program } from "@/lib/cal";
import { dateRange } from "@/lib/format";
import { programKey } from "@/lib/program-guide";
import type { BotLanguage } from "@/lib/whatsapp-languages";
import type { Choice } from "@/lib/whatsapp-send";

const PLACES = ["online", "murthal", "others"] as const;
type Place = (typeof PLACES)[number];
/** ashram1 to ashram3 are those of ASHRAMS (src/lib/content.ts), in its order. */
const ASHRAM_PAGES = ["ashram1", "ashram2", "ashram3"] as const;
export type MenuPage = "menu" | "programs" | Place | "ashrams" | (typeof ASHRAM_PAGES)[number];

/** The title of each choice (at most 24 characters in a list, 20 on a button) and, where it differs, what it sends. */
const MENU = {
  hi: {
    menu: "मेनू", ask: "आप क्या जानना चाहते हैं?", where: "🗓️ आप कार्यक्रम कहाँ करना चाहते हैं?",
    programs: "आगामी कार्यक्रम", online: "ऑनलाइन कार्यक्रम", murthal: "मुरथल आश्रम", others: "अन्य आश्रम",
    pick: "तिथियाँ, कमरे और बुकिंग देखने के लिए कार्यक्रम चुनें।", all: "सभी कार्यक्रम", none: "अभी यहाँ कोई कार्यक्रम तय नहीं है।", down: "कार्यक्रम सूची अभी नहीं खुल रही है। कृपया थोड़ी देर बाद फिर देखें।",
    ashrams: "आश्रम", whichAshram: "🏡 आप कौन सा आश्रम देखना चाहते हैं?", ashram1: "मुरथल (दिल्ली)", ashram2: "करमा, बिहार", ashram3: "माधोपुर, पंजाब", map: "नक्शा",
    centre: "पास का ध्यान केंद्र", centreAsk: "मुझे अपने पास का ध्यान केंद्र खोजना है",
    guide: "आध्यात्मिक मार्गदर्शक", guideAsk: "आध्यात्मिक मार्गदर्शक के साथ व्यक्तिगत परामर्श के बारे में बताएँ",
    profile: "मेरी प्रोफ़ाइल", book: "{program} ({place}) की तिथियाँ, कमरे और बुकिंग बताएँ",
  },
  en: {
    menu: "Menu", ask: "What would you like to know?", where: "🗓️ Where would you like to do a program?",
    programs: "Upcoming programs", online: "Online programs", murthal: "Murthal ashram", others: "Other ashrams",
    pick: "Choose a program to see its dates, rooms and booking.", all: "All programs", none: "No program is planned here at the moment.", down: "The list of programs can't be opened right now. Please try again a little later.",
    ashrams: "Our ashrams", whichAshram: "🏡 Which ashram would you like to see?", ashram1: "Murthal, near Delhi", ashram2: "Karma, Bihar", ashram3: "Madhopur, Punjab", map: "Map",
    centre: "Centre near me", centreAsk: "I want to find a meditation centre near me",
    guide: "Spiritual Guide", guideAsk: "Tell me about a one-to-one hour with a Spiritual Guide",
    profile: "My profile", book: "Tell me the dates, rooms and booking for {program} ({place})",
  },
  ta: {
    menu: "மெனு", ask: "நீங்கள் என்ன அறிய விரும்புகிறீர்கள்?", where: "🗓️ நிகழ்ச்சியை எங்கே செய்ய விரும்புகிறீர்கள்?",
    programs: "வரும் நிகழ்ச்சிகள்", online: "ஆன்லைன்", murthal: "முர்தல் ஆசிரமம்", others: "மற்ற ஆசிரமங்கள்",
    pick: "தேதிகள், அறைகள், முன்பதிவைக் காண ஒரு நிகழ்ச்சியைத் தேர்ந்தெடுக்கவும்.", all: "எல்லா நிகழ்ச்சிகளும்", none: "இப்போது இங்கே நிகழ்ச்சி எதுவும் திட்டமிடப்படவில்லை.", down: "நிகழ்ச்சிப் பட்டியலை இப்போது திறக்க முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயலவும்.",
    ashrams: "ஆசிரமங்கள்", whichAshram: "🏡 எந்த ஆசிரமத்தைப் பார்க்க விரும்புகிறீர்கள்?", ashram1: "முர்தல் (டெல்லி)", ashram2: "கர்மா, பீகார்", ashram3: "மாதோபூர், பஞ்சாப்", map: "வரைபடம்",
    centre: "அருகிலுள்ள மையம்", centreAsk: "என் அருகிலுள்ள தியான மையத்தைக் கண்டறிய வேண்டும்",
    guide: "ஆன்மீக வழிகாட்டி", guideAsk: "ஆன்மீக வழிகாட்டியுடன் தனிப்பட்ட ஆலோசனை பற்றிச் சொல்லுங்கள்",
    profile: "My profile", book: "{program} ({place}) தேதிகள், அறைகள், முன்பதிவு பற்றிச் சொல்லுங்கள்",
  },
  te: {
    menu: "మెనూ", ask: "మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు?", where: "🗓️ మీరు కార్యక్రమం ఎక్కడ చేయాలనుకుంటున్నారు?",
    programs: "రాబోయే కార్యక్రమాలు", online: "ఆన్‌లైన్", murthal: "ముర్తల్ ఆశ్రమం", others: "ఇతర ఆశ్రమాలు",
    pick: "తేదీలు, గదులు, బుకింగ్ చూడటానికి ఒక కార్యక్రమాన్ని ఎంచుకోండి.", all: "అన్ని కార్యక్రమాలు", none: "ప్రస్తుతం ఇక్కడ ఏ కార్యక్రమమూ లేదు.", down: "కార్యక్రమాల జాబితా ఇప్పుడు తెరుచుకోవడం లేదు. కొంతసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.",
    ashrams: "ఆశ్రమాలు", whichAshram: "🏡 మీరు ఏ ఆశ్రమాన్ని చూడాలనుకుంటున్నారు?", ashram1: "ముర్తల్ (ఢిల్లీ)", ashram2: "కర్మా, బీహార్", ashram3: "మాధోపూర్, పంజాబ్", map: "మ్యాప్",
    centre: "దగ్గరలోని కేంద్రం", centreAsk: "నా దగ్గరలోని ధ్యాన కేంద్రాన్ని కనుగొనాలి",
    guide: "ఆధ్యాత్మిక మార్గదర్శి", guideAsk: "ఆధ్యాత్మిక మార్గదర్శితో వ్యక్తిగత సంప్రదింపుల గురించి చెప్పండి",
    profile: "My profile", book: "{program} ({place}) తేదీలు, గదులు, బుకింగ్ గురించి చెప్పండి",
  },
  ja: {
    menu: "メニュー", ask: "何をお知りになりたいですか？", where: "🗓️ どこでプログラムに参加されますか？",
    programs: "今後のプログラム", online: "オンライン", murthal: "ムルタール道場", others: "その他の道場",
    pick: "日程、部屋、予約を見るプログラムを選んでください。", all: "すべてのプログラム", none: "現在ここで予定されているプログラムはありません。", down: "プログラム一覧を今は開けません。しばらくしてからもう一度お試しください。",
    ashrams: "道場", whichAshram: "🏡 どの道場をご覧になりますか？", ashram1: "ムルタール（デリー）", ashram2: "カルマ（ビハール州）", ashram3: "マドプール", map: "地図",
    centre: "近くの瞑想センター", centreAsk: "近くの瞑想センターを探したいです",
    guide: "スピリチュアルガイド", guideAsk: "スピリチュアルガイドとの個人相談について教えてください",
    profile: "My profile", book: "{program}（{place}）の日程、部屋、予約を教えてください",
  },
};
type MenuLanguage = keyof typeof MENU;
export const menuLanguage = (language: BotLanguage): MenuLanguage => (language in MENU ? (language as MenuLanguage) : "en");

/** Under every answer for people who can tap; the menu it opens has the language too. */
export const MENU_CHOICE: Choice = { id: "Menu", title: "☰ मेनू / Menu" };

const plain = (text: string) => text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
const PAGES = new Map<string, { page: MenuPage; language: MenuLanguage }>();
for (const language of Object.keys(MENU) as MenuLanguage[]) {
  for (const page of ["menu", "programs", ...PLACES, "ashrams", ...ASHRAM_PAGES] as const) if (!PAGES.has(plain(MENU[language][page]))) PAGES.set(plain(MENU[language][page]), { page, language });
}
for (const [said, page, language] of [["main menu", "menu", "en"], ["मेन्यू", "menu", "hi"], ["programs", "programs", "en"], ["program", "programs", "en"], ["कार्यक्रम", "programs", "hi"], ["ashram", "ashrams", "en"], ["ashrams", "ashrams", "en"], ["location", "ashrams", "en"], ["address", "ashrams", "en"], ["पता", "ashrams", "hi"]] as const) PAGES.set(plain(said), { page, language });
/** The list someone asks for, by tapping or writing its name and nothing else. */
export const pageAsked = (said: string) => PAGES.get(plain(said));

/** At most five, so that the questions and the language fit in the same list. */
export function menuChoices(language: BotLanguage, member: boolean): Choice[] {
  const m = MENU[menuLanguage(language)];
  return [
    { id: m.programs, title: `🗓️ ${m.programs}` },
    ...(member ? [{ id: m.profile, title: `🙏 ${m.profile}` }] : []),
    { id: m.ashrams, title: `🏡 ${m.ashrams}` },
    { id: m.centreAsk, title: `📍 ${m.centre}` },
    { id: m.guideAsk, title: `🧘 ${m.guide}` },
  ];
}
export const menuText = (language: BotLanguage) => `☰ *${MENU[menuLanguage(language)].menu}*\n\n${MENU[menuLanguage(language)].ask}`;

export function placeChoices(language: BotLanguage): { text: string; choices: Choice[] } {
  const m = MENU[menuLanguage(language)];
  return { text: m.where, choices: PLACES.map((place) => ({ id: m[place], title: m[place] })) };
}

export function ashramChoices(language: BotLanguage): { text: string; choices: Choice[] } {
  const m = MENU[menuLanguage(language)];
  return { text: m.whichAshram, choices: ASHRAM_PAGES.map((page) => ({ id: m[page], title: m[page] })) };
}

/** One ashram: where it is, its phone and a map; a pin too once its exact place is known (pin in src/lib/content.ts). */
export function ashramCard(language: BotLanguage, page: MenuPage) {
  const lang = menuLanguage(language);
  const m = MENU[lang];
  const t = lang === "hi" ? hindi : (x: string) => x;
  const i = ASHRAM_PAGES.findIndex((x) => x === page);
  const ashram = ASHRAMS[i];
  return {
    text: `🏡 *${t(ashram.name)}*\n\n📍 ${t(ashram.place)}\n📞 ${ashram.tel}\n🗺️ ${m.map}: ${ashram.map}`,
    // Only of Murthal is there a photo of the ashram itself.
    picture: i === 0 ? "/photos/ashram-garden.jpg" : undefined,
    pin: ashram.pin && { ...ashram.pin, name: ashram.name, address: ashram.place },
    choices: [{ id: i === 0 ? m.murthal : m.others, title: m.programs }, MENU_CHOICE] as Choice[],
  };
}

const hindi = makeTranslate(ui, content);
const atMurthal = (p: Program) => /murthal/i.test(`${p.venue} ${p.venue_address}`);
const placeOf = (p: Program): Place => (p.mode === "Online" ? "online" : atMurthal(p) ? "murthal" : "others");
const MAX_ROWS = 9; // the tenth is the menu

/** The next programs of one kind, each once with its first date. `programsPage`: where all of them are. Never throws. */
export async function programChoices(language: BotLanguage, place: Place, programsPage: string): Promise<{ text: string; choices: Choice[] }> {
  const lang = menuLanguage(language);
  const m = MENU[lang];
  const t = lang === "hi" ? hindi : (x: string) => x;
  const { ok, programs, today } = await getUpcoming(365);
  if (!ok) return { text: `${m.down}\n\n${m.all}: ${programsPage}`, choices: [MENU_CHOICE] };
  const next = new Map<string, Program>();
  for (const p of programs.filter((x) => x.start_date >= today && placeOf(x) === place).sort((a, b) => a.start_date.localeCompare(b.start_date))) {
    const key = `${programKey(p.title)} ${place === "others" ? p.venue : ""}`;
    if (!next.has(key)) next.set(key, p);
  }
  const rows = [...next.values()].slice(0, MAX_ROWS).map((p): Choice => {
    const title = t(p.title);
    const where = place === "others" ? t(p.venue) : m[place];
    const dates = `${t(dateRange(p.start_date, p.end_date))}${place === "others" ? `, ${where}` : ""}`;
    // The list cuts a long name, so the whole of it is then in the line below.
    return { id: m.book.replace("{program}", () => title).replace("{place}", () => where), title, description: title.length > 24 ? `${dates} · ${title}` : dates };
  });
  return { text: `🗓️ *${m[place]}*\n\n${rows.length ? m.pick : m.none}\n${m.all}: ${programsPage}`, choices: [...rows, MENU_CHOICE] };
}
