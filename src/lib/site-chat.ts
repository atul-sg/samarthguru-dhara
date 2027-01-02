/**
 * The services of Ask Samarthguru in the chat on the site (src/components/Assistant.tsx), the same as on WhatsApp: a menu,
 * program lists with the calendar's booking page, ashrams, centres and Spiritual Guides. The lists and cards come from
 * src/lib/whatsapp-menu.ts; other questions go to Claude.
 *
 * On WhatsApp a member is known by the number they write from. A visitor of the site is not, so "My profile" leads to the
 * members' app, where they sign in: nobody's details are shown for a typed name or number. The members' app has the same chat
 * (`inApp`): there it leads to the app's own profile page.
 */
import "server-only";
import { ANSWER_LANGUAGES, LANGUAGE_CODES, languageOfAnswer, type AnswerLanguage, type MenuReply, type Services } from "@/lib/assistant";
import { checkBookingLinks } from "@/lib/booking-tools";
import { SITE_URL } from "@/lib/seo";
import { BOT_WHATSAPP, MEMBER_LOGIN_URL } from "@/lib/site";
import { TEXTS } from "@/lib/whatsapp-languages";
import { asksProfile, isGreeting } from "@/lib/whatsapp-member";
import { monthAsked, monthList } from "@/lib/month-list";
import { ashramCard, ashramChoices, helpText, MENU, menuChoices, menuText, menuWord, MENU_CHOICE, pageAsked, placeChoices, programAsked, programCard, programChoices } from "@/lib/whatsapp-menu";
import type { Choice } from "@/lib/whatsapp-send";

const PROGRAMS_PAGE = `${SITE_URL}/upcoming-program/`;

/** The Tamil, Telugu and Japanese texts have not been checked by a speaker yet. */
const OWN: Record<AnswerLanguage, { heading: string; profile: string; login: string; whatsapp: string }> = {
  hi: {
    heading: "कार्यक्रम और सेवाएँ",
    profile: "आपकी प्रोफ़ाइल, साधना यात्रा और अगला कार्यक्रम केवल आपको दिखते हैं। इन्हें देखने के लिए सदस्य ऐप में लॉगिन करें, या अपने पंजीकृत नंबर से WhatsApp पर \"मेरी प्रोफ़ाइल\" लिखें।",
    login: "सदस्य लॉगिन", whatsapp: "WhatsApp खोलें",
  },
  en: {
    heading: "Programs and services",
    profile: "Your profile, sadhna journey and next program are shown only to you. To see them, log in to the members' app, or write \"my profile\" on WhatsApp from your registered number.",
    login: "Member login", whatsapp: "Open WhatsApp",
  },
  ta: {
    heading: "நிகழ்ச்சிகளும் சேவைகளும்",
    profile: "உங்கள் சுயவிவரமும் அடுத்த நிகழ்ச்சியும் உங்களுக்கு மட்டுமே காட்டப்படும். அவற்றைக் காண உறுப்பினர் செயலியில் உள்நுழையவும், அல்லது பதிவு செய்த எண்ணிலிருந்து WhatsApp-இல் \"my profile\" என்று எழுதவும்.",
    login: "உறுப்பினர் உள்நுழைவு", whatsapp: "WhatsApp திறக்கவும்",
  },
  te: {
    heading: "కార్యక్రమాలు, సేవలు",
    profile: "మీ ప్రొఫైల్, తదుపరి కార్యక్రమం మీకు మాత్రమే కనిపిస్తాయి. వాటిని చూడటానికి సభ్యుల యాప్‌లో లాగిన్ అవ్వండి, లేదా మీ నమోదిత నంబర్ నుండి WhatsAppలో \"my profile\" అని రాయండి.",
    login: "సభ్యుల లాగిన్", whatsapp: "WhatsApp తెరవండి",
  },
  ja: {
    heading: "プログラムとサービス",
    profile: "プロフィールと次のプログラムは、ご本人だけに表示されます。会員アプリにログインするか、登録済みの番号からWhatsAppで「my profile」と送ってください。",
    login: "会員ログイン", whatsapp: "WhatsAppを開く",
  },
};

export const services = () =>
  Object.fromEntries(LANGUAGE_CODES.map((code): [AnswerLanguage, Services] => [code, { heading: OWN[code].heading, menu: menuWord(code), book: TEXTS[code].book, choices: menuChoices(code, true) }])) as Record<AnswerLanguage, Services>;

const isLanguage = (v: unknown): v is AnswerLanguage => LANGUAGE_CODES.includes(v as AnswerLanguage);
/** WhatsApp's marks as the Markdown that the chat shows: bold, and a link of its own for "Map: https://…" and a phone number. */
const forSite = (text: string) =>
  text
    .replace(/\*([^*\n]+)\*/g, "**$1**")
    .replace(/^(.+): (https?:\/\/\S+)$/gm, "[$1]($2)")
    .replace(/(\+\d{10,14})/g, "[$1](tel:$1)");

/** The answer to a tap in the menu, or to its words typed in; null for everything that is for Claude. `chosen`: the language of the chat, `site`: that of the page. */
export async function menuReply(said: string, chosen: unknown, site: unknown, inApp = false): Promise<MenuReply | null> {
  const found = pageAsked(said);
  const code = programAsked(said);
  const profile = asksProfile(said);
  const greeted = isGreeting(said);
  const month = monthAsked(said);
  if (!found && !code && !profile && !greeted && !month) return null;
  const pageLanguage = isLanguage(site) ? site : "en";
  const language = isLanguage(chosen) ? chosen : (found?.language ?? (code ? pageLanguage : (month?.language ?? languageOfAnswer(said))));
  const reply = (text: string, choices: Choice[] = [], more: Partial<MenuReply> = {}): MenuReply => ({
    text: forSite(text), choices: choices.filter((c) => c.id !== MENU_CHOICE.id), book: TEXTS[language].book, ...more,
  });

  if (profile && inApp) return reply(`👤 ${MENU[language].profile}: ${new URL("/profile", MEMBER_LOGIN_URL)}`);
  if (profile) return reply(`👤 ${OWN[language].profile}\n\n${OWN[language].login}: ${MEMBER_LOGIN_URL}\n${OWN[language].whatsapp}: ${BOT_WHATSAPP}?text=${encodeURIComponent("my profile")}`);
  if (month) {
    const { parts, text, choices } = await monthList(month, language, PROGRAMS_PAGE);
    return reply([...parts, text].join("\n\n"), choices);
  }
  if (code) {
    const card = await programCard(language, code, PROGRAMS_PAGE);
    const { program } = card;
    // BookButton asks the calendar for Hindi by itself on a Hindi page.
    const inHindi = program?.booking_url && language === "hi" && pageLanguage !== "hi";
    return reply(card.about ?? card.text, card.choices, program && { program: inHindi ? { ...program, booking_url: `${program.booking_url}&lang=hi` } : program });
  }
  if (!found) return reply(helpText(language, true, true), ANSWER_LANGUAGES[language].questions.map((q) => ({ id: q, title: q })));
  const { page } = found;
  if (page === "menu") return reply(menuText(language), menuChoices(language, true));
  if (page === "ashrams") {
    const { text, choices } = ashramChoices(language);
    return reply(text, choices);
  }
  if (page === "ashram1" || page === "ashram2" || page === "ashram3") {
    const { text, picture, choices } = ashramCard(language, page);
    return reply(text, choices, { picture });
  }
  const { text, choices } = page === "programs" ? placeChoices(language) : await programChoices(language, page, PROGRAMS_PAGE);
  // Here a long name is not cut, so it need not be said again in the line below.
  return reply(text, choices.map((c) => (c.description ? { ...c, description: c.description.replace(` · ${c.title}`, "") } : c)));
}

/** The answer as it is written, with each booking link checked (checkBookingLinks) before the visitor can see it. */
export function withCheckedLinks(answer: ReadableStream<Uint8Array>, chosen: unknown): ReadableStream<Uint8Array> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let held = "";
  let seen = "";
  const send = async (text: string, out: TransformStreamDefaultController<Uint8Array>) => {
    if (!text) return;
    seen = (seen + text).slice(0, 2000);
    out.enqueue(encoder.encode(await checkBookingLinks(text, (isLanguage(chosen) ? chosen : languageOfAnswer(seen)) === "hi")));
  };
  return answer.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      async transform(chunk, out) {
        held += decoder.decode(chunk, { stream: true });
        // A link still being written waits until it is whole.
        const ready = held.search(/(?:h|ht|htt|http\S*)$/);
        const text = ready < 0 ? held : held.slice(0, ready);
        held = ready < 0 ? "" : held.slice(ready);
        await send(text, out);
      },
      flush: (out) => send(held, out),
    }),
  );
}
