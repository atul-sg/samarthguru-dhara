/**
 * Ask Samarthguru on WhatsApp: a message to the business number gets the same answer as the chat on the site (src/lib/ask.ts),
 * rewritten for WhatsApp. Here it also looks up program dates, rooms and booking links (src/lib/booking-tools.ts).
 * Ozonetel posts the messages to src/app/api/whatsapp/route.ts and sends the answers.
 *
 * Settings (server, read at runtime): WHATSAPP_BOT ("on" to answer), WHATSAPP_BOT_NUMBERS (while trying it out: only these
 * numbers are answered), WHATSAPP_PROFILE (src/lib/whatsapp-member.ts), WHATSAPP_CALLBACK_TOKEN, and those of src/lib/whatsapp-send.ts, which sends the messages.
 */
import "server-only";
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { cleanTurns, enabled, NO_ANSWER, overDailyLimit, writeAnswer, type Turn } from "@/lib/ask";
import { checkBookingLinks } from "@/lib/booking-tools";
import { businessNumber, canTap, fullNumber, numberList, refused, sendChoices, sendPicture, sendPin, sendText, sendVideo, MAX_BODY, type Choice, type Pin, type Sent } from "@/lib/whatsapp-send";
import { ANSWER_LANGUAGES, clock, LANGUAGE_CODES, languageOfAnswer, readChoices, readReply, SOURCES_MARK, videoUrl, type AnswerLanguage, type VideoSource } from "@/lib/assistant";
import { SITE_URL } from "@/lib/seo";
import { PHOTOS } from "@/lib/site";
import { answerIn, LANGUAGE_CHOICE, LANGUAGES, languageAsked, languageOf, LISTED_LANGUAGES, numberHint, numberIn, startQuestions, TEXTS, type BotLanguage } from "@/lib/whatsapp-languages";
import { monthAsked, monthList, type MonthAsked } from "@/lib/month-list";
import { clipOf } from "@/lib/whatsapp-clip";
import { ashramCard, ashramChoices, helpText, isButton, menuChoices, menuLanguage, menuText, MENU_CHOICE, pageAsked, placeChoices, programAsked, programCard, programChoices, type MenuPage } from "@/lib/whatsapp-menu";
import { asksProfile, byName, choiceIn, diaryOf, familyMessage, isGreeting, membersByPhone, nameOf, NEXT_HEADINGS, profileOf, profilesFor, recordOf } from "@/lib/whatsapp-member";

const isOn = () => process.env.WHATSAPP_BOT === "on" && enabled() && Boolean(process.env.OZONETEL_API_KEY && businessNumber());
const onlyNumbers = () => numberList(process.env.WHATSAPP_BOT_NUMBERS);

const s = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "").trim();
type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => Boolean(v) && typeof v === "object" && !Array.isArray(v);

/* ---- Reading what Ozonetel posts ---- */

/** kind "other": a voice message, picture and so on, which cannot be answered. tap: the id of the button or list row that was tapped, if it came along; body is then its title. */
export interface Incoming { id: string; phone: string; kind: "text" | "other"; body: string; at: number; tap?: string }

const STATUSES = ["sent", "delivered", "read", "failed"];
/** Nothing to answer: a 👍, a sticker, a filled-in form, the answer to a call request, WhatsApp's own notices. */
const UNANSWERED = ["reaction", "sticker", "system", "unsupported", "unknown", "nfm_reply", "call_permission_reply", "order"];
const first = (o: Json, keys: string[]) => keys.map((k) => s(o[k])).find(Boolean) ?? "";

const MEDIA = ["image", "audio", "voice", "ptt", "video", "document", "file", "location", "contact", "contacts", "media"];
/** Events of the same form that are not a message someone wrote to us. Our own answers are also known by their words (takeIncoming). */
const NOT_FROM_THEM = /outgoing|outbound|agent|status|deliver/i;
/** A field that says what a callback is, for the log; "?" if it looks like anything but a plain word. */
const word = (v: unknown) => (/^[\w.-]{0,30}$/.test(s(v)) ? s(v) || "-" : "?");

/**
 * The button or list row that was tapped. How Ozonetel posts one is not known yet, so it is looked for by the names WhatsApp
 * uses (button_reply, list_reply with id and title; button with payload and text), at any depth, also in JSON inside a text.
 */
function tapped(v: unknown, depth = 0): { id: string; title: string } | null {
  if (typeof v === "string" && /^\s*\{/.test(v)) {
    try {
      return tapped(JSON.parse(v), depth + 1);
    } catch {
      return null;
    }
  }
  if (!isObject(v) || depth > 5) return null;
  const id = first(v, ["id", "payload", "postbackText"]);
  const title = first(v, ["title", "text"]);
  if (id && title) return { id, title };
  for (const k of ["button_reply", "list_reply", "interactive", "button", "reply", "body", "data", "message"]) {
    const found = tapped(v[k], depth + 1);
    if (found) return found;
  }
  return null;
}

/**
 * How Ozonetel really posts a message (seen 2026-12-30): { event, campaign_number, caller: { phone_number }, data: { type,
 * body: { msgId, type, timestamp, body } } }. The values of event and the types are not documented, so they are logged.
 */
function readOzonetel(m: Json, ours: string): Incoming | null {
  const { caller, data } = m as { caller: Json; data: Json };
  const content = isObject(data.body) ? data.body : {};
  const type = s(content.type).toLowerCase();
  // A tap has its id and time one level deeper (seen 2026-12-31): { id, title, data: { msgId, contextId, id, title, timestamp } }.
  const deeper = isObject(content.data) ? content.data : {};
  const stamp = s(content.timestamp) || s(deeper.timestamp);
  const about = `event ${word(m.event)}, type ${word(data.type)}/${word(content.type)}, time ${stamp.slice(0, 40).replace(/\d/g, "9").replace(/[^9\s:.,TZ+/-]/g, "x")}`;
  const phone = fullNumber(s(caller.phone_number)) || fullNumber(s(caller.id));
  const tap = type === "text" ? null : tapped(content);
  const text = tap?.title || s(content.body) || s(content.Body) || (type === "text" ? "" : first(content, ["title", "text", "id"]) || s(data.body));
  const kind = MEDIA.includes(type) || MEDIA.includes(s(data.type).toLowerCase()) ? "other" : "text";
  const skip = [m.event, data.type, content.type].some((v) => NOT_FROM_THEM.test(s(v))) || UNANSWERED.includes(type) || phone === ours;
  const readable = /^\d{8,15}$/.test(phone) && (kind === "other" || Boolean(text));
  console.log(`whatsapp: from Ozonetel: ${about}${skip ? ", nothing to answer" : readable ? "" : ", no number or text"}${type === "text" && readable ? "" : `, fields ${shape(data)}`}`);
  if (skip || !readable) return null;
  const seconds = Number(stamp);
  const at = seconds > 1e12 ? seconds : seconds > 1.5e9 ? seconds * 1000 : Date.now();
  // The same button can be tapped twice within a minute.
  const id = s(content.msgId) || (s(deeper.msgId) && `${s(deeper.msgId)} ${stamp}`) || createHash("sha256").update(`${phone}|${Math.floor(at / 60_000)}|${text}`).digest("hex");
  return { id: id.slice(0, 200), phone, kind, body: kind === "text" ? text.slice(0, 1500) : "", at, ...(tap ? { tap: tap.id } : {}) };
}

/** null: read, but nothing to answer. undefined: not a message we can read. */
function readMessage(m: Json, ours: string): Incoming | null | undefined {
  const inner = isObject(m.message) ? m.message : {};
  const sender = isObject(m.sender) ? m.sender : isObject(m.from) ? m.from : {};
  const phone = (first(m, ["from", "sender", "sender_id", "wa_id", "mobile", "phone", "customer_number"]) || first(sender, ["id", "wa_id", "phone"])).replace(/\D/g, "");
  if (!/^\d{8,15}$/.test(phone)) return undefined;
  if (phone === ours) return null; // the echo of our own message
  const interactive = isObject(m.interactive) ? m.interactive : isObject(inner.interactive) ? inner.interactive : {};
  const reply = [interactive.button_reply, interactive.list_reply].find(isObject);
  const textOf = (v: unknown): string => (isObject(v) ? first(v, ["body", "text"]) : s(v));
  const type = (s(m.type) || s(m.message_type) || s(inner.type)).toLowerCase();
  if (UNANSWERED.includes(type) || UNANSWERED.includes(s(interactive.type).toLowerCase())) return null;
  const isText = !type || ["text", "button", "interactive", "message"].includes(type);
  const body = isText ? s(reply?.title) || textOf(m.button) || textOf(m.text) || textOf(inner.text) || textOf(inner.button) || s(inner.body) || s(m.message) || s(m.body) : "";
  if (isText && !body) return undefined;
  const seconds = Number(first(m, ["timestamp", "time"]));
  const at = seconds > 1e12 ? seconds : seconds > 1.5e9 ? seconds * 1000 : Date.now();
  // Without an id, the same words from the same number in the same minute are one message.
  const id = first(m, ["id", "message_id", "messageId", "wamid", "MetaMessageId"]) || first(inner, ["id"])
    || createHash("sha256").update(`${phone}|${Math.floor(at / 60_000)}|${body}`).digest("hex");
  return { id: id.slice(0, 200), phone, kind: isText ? "text" : "other", body: body.slice(0, 1500), at, ...(s(reply?.id) ? { tap: s(reply?.id) } : {}) };
}

/**
 * Sorts a callback into people's messages and statuses of ours. The send API's guide says incoming messages come to this
 * address too but not how they look, so besides the form seen so far (readOzonetel), WhatsApp's own envelope (entry, changes,
 * value, messages) and a bare message are read.
 */
export function readIncoming(body: unknown): { messages: Incoming[]; statuses: Json[]; ignored: number } {
  let ignored = 0;
  const messages: Incoming[] = [];
  const statuses: Json[] = [];
  const walk = (v: unknown, depth: number) => {
    if (depth > 8) return;
    if (Array.isArray(v)) return v.forEach((x) => walk(x, depth + 1));
    if (!isObject(v)) return;
    if (isObject(v.caller) && isObject(v.data)) {
      const m = readOzonetel(v, businessNumber());
      if (m) messages.push(m);
      else ignored++;
      return;
    }
    const wrapped = ["entry", "changes", "value", "messages", "statuses", "data", "payload"].filter((k) => v[k] && typeof v[k] === "object");
    if (wrapped.length) return wrapped.forEach((k) => walk(v[k], depth + 1));
    if (STATUSES.includes(s(v.status).toLowerCase()) && (v.queue_id || v.recipient_id || v.MetaMessageId || v.id)) return void statuses.push(v);
    const m = readMessage(v, businessNumber());
    if (m) messages.push(m);
    else if (m === null) ignored++;
  };
  walk(body, 0);
  return { messages, statuses, ignored };
}

/** The field names of something we could not read, without its contents. */
export function shape(v: unknown, depth = 0): string {
  if (Array.isArray(v)) return `[${v.length ? shape(v[0], depth + 1) : ""}]`;
  if (isObject(v)) return depth > 5 ? "{…}" : `{${Object.keys(v).slice(0, 30).map((k) => `${k.slice(0, 40)}:${shape(v[k], depth + 1)}`).join(",")}}`.slice(0, 1500);
  return v === null ? "null" : typeof v;
}

/* ---- Writing for WhatsApp ---- */

/** One of our own notices, in the person's language; when we don't know it, in Hindi and English. */
function notice(which: "onlyText" | "sorry" | "slow", said: string, chosen?: BotLanguage): string {
  const language = chosen ?? (said ? languageOf(said) : null);
  return language ? TEXTS[language][which] : `${TEXTS.hi[which]}\n\n${TEXTS.en[which]}`;
}

/* ---- Choosing the language ---- */

/** The choices for people who can't tap: they answer with the number (meant). Must be in the order in which they are kept. */
const numbered = (choices: Choice[], show = (c: Choice) => (c === LANGUAGE_CHOICE || c === MENU_CHOICE ? c.title : c.id)) => choices.map((c, i) => `${i + 1}. ${show(c)}`).join("\n");

function languageMenu(): Reply {
  const choices: Choice[] = [
    { id: "Auto", title: "Auto", description: "जिस भाषा में आप लिखें / The language you write in" },
    ...LISTED_LANGUAGES.map((code) => ({ id: LANGUAGES[code].label, title: LANGUAGES[code].label, description: LANGUAGES[code].english })),
  ];
  const text = "🌐 अपनी भाषा चुनें / Choose your language";
  const list = choices.map((c, i) => `${i + 1}. ${c.title}${c.title === c.description ? "" : ` (${c.description})`}`).join("\n");
  return { messages: [{ text, choices, plain: `${text}\n\n${list}\n\n_भाषा का नंबर या नाम लिखकर भेजें / Reply with its number or name_` }], answer: "", choices, language: "hi" };
}

const AUTO_CONFIRMED = "🌐 अब मैं उसी भाषा में उत्तर दूँगा जिसमें आप लिखेंगे।\n\nFrom now on I will answer in the language you write in.";

const questionChoices = (language: BotLanguage) => [...startQuestions(language).map((q): Choice => ({ id: q, title: q, ...(q.length > 24 ? { description: q } : {}) })), LANGUAGE_CHOICE];

/** A notice, with a button to the menu for people who can tap. */
const withMenu = (text: string, tap: boolean): string | Reply => (tap ? { messages: [{ text, choices: [MENU_CHOICE] }], answer: "", choices: [MENU_CHOICE], language: "hi" } : text);

/** A message of our own with choices: numbered by their titles, and the line below each, for people who can't tap. */
function pick(text: string, choices: Choice[], language: BotLanguage): Reply {
  const show = (c: Choice) => (c.description && c.description !== c.title ? `${c.title}: ${c.description}` : c.title);
  return { messages: [{ text, choices, plain: `${text}\n\n${numbered(choices, show)}\n\n${numberHint(language)}` }], answer: "", choices, language };
}

/** The bot's own lists: the menu, where a program can be done, and the programs there. */
async function menuPage(page: MenuPage, language: BotLanguage, member: boolean): Promise<Reply> {
  if (page === "ashrams") {
    const { text, choices } = ashramChoices(language);
    return pick(text, choices, language);
  }
  if (page.startsWith("ashram")) {
    const { text, picture, pin, choices } = ashramCard(language, page);
    return { messages: [{ text, ...(picture && here() ? { picture: here() + picture } : {}) }, ...(pin ? [{ text: "", pin }] : []), { text: menuText(language), choices }], answer: "", choices, language };
  }
  if (page === "menu") return pick(menuText(language), [...menuChoices(language, member), ...questionChoices(language)], language);
  const { text, choices } = page === "programs" ? placeChoices(language) : await programChoices(language, page as "online" | "murthal" | "others", toHere(`${SITE_URL}/upcoming-program/`));
  return pick(text, choices, language);
}

/** All programs of a month, a message for each kind of place: together they can be longer than WhatsApp takes. */
async function monthReply(asked: MonthAsked, language: BotLanguage): Promise<Reply> {
  const { parts, text, choices } = await monthList(asked, language, toHere(`${SITE_URL}/upcoming-program/`));
  const end = pick(text, choices, language);
  // Kept as the answer, so that Claude knows what a next question is about.
  return { ...end, messages: [...parts.flatMap(inPieces).map((part) => ({ text: part })), ...end.messages], answer: [...parts, text].join("\n\n") };
}
/** Cut between lines, well below WhatsApp's 4,096 characters. */
function inPieces(text: string): string[] {
  const pieces = [""];
  for (const line of text.split("\n")) {
    if (pieces[pieces.length - 1].length + line.length > 3500) pieces.push("");
    pieces[pieces.length - 1] += `${pieces[pieces.length - 1] ? "\n" : ""}${line}`;
  }
  return pieces;
}

/** A chat begins with it (user, 2026-12-31). */
const GURU_PHOTO = PHOTOS.guruSmiling;

/** For someone who only says hello: what the bot can help with, line by line, and the menu. Claude would go on about the earlier questions. */
function greeting(language: BotLanguage, member: boolean, tap: boolean, askLanguage: boolean): Reply | null {
  const text = LANGUAGE_CODES.includes(language as AnswerLanguage) ? helpText(language, member) : "";
  if (!text) return null;
  const questions = questionChoices(language);
  if (tap) {
    const menu = pick(menuText(language), [...menuChoices(language, member), ...questions], language);
    return { ...menu, messages: [{ text, ...(here() ? { picture: here() + GURU_PHOTO } : {}) }, ...(askLanguage ? [LANGUAGE_BUTTONS] : []), ...menu.messages] };
  }
  const choices = [menuChoices(language, member)[0], ...questions]; // the programs, which Claude then answers
  return { messages: [{ text: `${text}\n\n${numbered(choices)}\n\n${numberHint(language)}` }], answer: "", choices, language };
}

/** In the welcome, until someone has chosen (user, 2027-01-01). WhatsApp has room for three buttons: the third opens the whole list. */
const LANGUAGE_BUTTONS: Message = {
  text: "🌐 अपनी भाषा चुनें / Choose your language",
  choices: [...(["hi", "en"] as const).map((code) => ({ id: LANGUAGES[code].label, title: LANGUAGES[code].label })), { id: LANGUAGE_CHOICE.id, title: "தமிழ் తెలుగు 日本語 …" }],
  // Without numbers: those belong to the menu that follows.
  plain: `🌐 भाषा का नाम लिखें / Write your language: ${LISTED_LANGUAGES.map((code) => LANGUAGES[code].label).join(", ")}`,
};

function languageConfirmed(language: BotLanguage, member: boolean, tap: boolean): Reply {
  const text = `🌐 ${TEXTS[language].set}`;
  if (tap) return pick(text, [...menuChoices(language, member), ...questionChoices(language)], language);
  const choices = questionChoices(language);
  return { messages: [{ text, choices, plain: `${text}\n\n${numbered(choices)}\n\n${numberHint(language)}` }], answer: "", choices, language };
}

const MAX_VIDEOS = 8;

/** This site's own address. SITE_URL is the main domain, where the old site still answers and the newer pages are missing (seen 2026-12-30). */
const here = () => (process.env.WHATSAPP_CALLBACK_BASE || "").trim().replace(/\/+$/, "");
/** Links to pages of the site lead to this site. */
const toHere = (text: string) => (here() ? text.replaceAll(`${SITE_URL}/`, `${here()}/`) : text);
/** For Claude, which knows the pages by the main domain: seeing the other address in its earlier answers, it took it for a mistake and "corrected" it (seen 2026-12-30). */
const fromHere = (text: string) => (here() ? text.replaceAll(`${here()}/`, `${SITE_URL}/`) : text);
/** Our own copy at the right second, as in the chat on the site (src/app/watch); YouTube when we don't know our address. */
const watchLink = (v: VideoSource, language: BotLanguage) =>
  here() ? `${here()}/watch/${encodeURIComponent(v.id)}/?${v.start > 5 ? `t=${v.start}&` : ""}lang=${language}` : videoUrl(v);
const MAX_ANSWER = 2800; // WhatsApp takes 4,096 characters in all

/** One WhatsApp message. `plain` is the same as text, for people who don't get buttons. `picture`: a photo with the text under it. `video`: the part of it that answers, to play in the chat, else its picture. `pin`: only a place on the map. */
type Message = { text: string; plain?: string; choices?: Choice[]; picture?: string; video?: VideoSource; pin?: Pin };
/** What is sent for one question. `answer` is its text alone, kept for the next question; `choices` all that can be tapped. */
type Reply = { messages: Message[]; answer: string; choices: Choice[]; language: BotLanguage };

/** What writeAnswer sent, as WhatsApp messages. */
export function forWhatsApp(raw: string, withNote: boolean, tap: boolean, chosen?: BotLanguage): Reply {
  const reply = readReply(raw);
  const videos = reply.videos.slice(0, MAX_VIDEOS);
  let answer = toHere(reply.text)
    .replace(/ ?\[(\d+(?:, \d+)*)\]/g, (_, list: string) => {
      const shown = list.split(", ").filter((n) => Number(n) <= videos.length);
      return shown.length ? ` [${shown.join(", ")}]` : "";
    })
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label: string, url: string) => (label === url ? url : `${label}: ${url}`))
    .replace(/^#{1,6}\s+(.+?)\s*$/gm, "*$1*")
    .replace(/\*\*(.+?)\*\*/g, "*$1*")
    .replace(/^(\s*)[*-]\s+/gm, "$1• ")
    .replace(/( \[[\d, ]+\])\1+/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (answer.length > MAX_ANSWER) {
    const cut = answer.slice(0, MAX_ANSWER);
    answer = `${cut.slice(0, Math.max(cut.lastIndexOf("\n"), cut.lastIndexOf(". "), cut.lastIndexOf("। "), MAX_ANSWER / 2) + 1).trim()} …`;
  }
  const language = chosen ?? languageOf(answer);
  const t = TEXTS[language];
  const next = readChoices(raw);
  // Buttons are three at most: two questions and the menu, which has the language. A list has ten rows.
  const choices = tap ? [...next.slice(0, next.length <= 3 ? 2 : 9), MENU_CHOICE] : next.length ? [...next.slice(0, 9), LANGUAGE_CHOICE] : [];
  // Only the choices are numbered, or a "2" could mean two things.
  if (next.length) answer = answer.replace(/^(\s*)\d{1,2}[.)]\s+/gm, "$1• ");
  const watchLines = (some: VideoSource[], from = 1) => some.map((v, i) => `[${i + from}] ${v.title.replace(/[*_~`]/g, "").slice(0, 90)}${v.start > 5 ? ` (${clock(v.start)})` : ""}\n${watchLink(v, language)}`).join("\n");
  const watch = videos.length ? `▶️ *${t.watch}*\n${watchLines(videos)}` : "";
  const more = choices.length ? `💬 *${t.more}*\n${numbered(choices)}\n\n${numberHint(language)}` : "";
  const note = withNote ? `_${t.note}_${choices.length ? "" : `\n\n🌐 भाषा बदलने के लिए "भाषा" लिखें / To change the language, write "language"`}` : "";
  const join = (...parts: string[]) => parts.filter(Boolean).join("\n\n");
  const plain = join(answer, watch, more, note);
  const done = (...messages: Message[]) => ({ messages, answer, choices, language });
  if (!tap) return done({ text: plain });

  if (!videos.length) {
    const text = join(answer, note);
    return text.length <= MAX_BODY ? done({ text, choices, plain }) : done({ text }, { text: `💬 *${t.more}*`, choices, plain: more });
  }
  // The first video plays in the chat, with the link to watch on from that second; the others stay in the text.
  const [top] = videos;
  const picture = { url: `https://i.ytimg.com/vi/${encodeURIComponent(top.id)}/hqdefault.jpg`, caption: `▶️ *${t.watch}*\n${watchLines(videos.slice(0, 1))}` };
  const others = videos.length > 1 ? `▶️ *${t.watch}*\n${watchLines(videos.slice(1), 2)}` : "";
  return done({ text: join(answer, others, note) }, { text: picture.caption, picture: picture.url, video: top }, { text: `💬 *${t.more}*`, choices, plain: more });
}

/* ---- Keeping and answering ---- */

const HOUR_LIMIT = 30; // choosing by tapping takes several short messages
const DAY_LIMIT = 80;
const MINUTE = 60_000;
const TOO_OLD = 30 * MINUTE;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const AT_ONCE = 4;

type AskRow = { id: number; phone: string; kind: string; question: string; answer: string; status: string; at: number; choices: string };
const store = globalThis as unknown as {
  waDb?: DatabaseSync;
  /** Numbers being answered now; true when more came in meanwhile. */
  waBusy?: Map<string, boolean>;
  waActive?: number;
  waWaiting?: (() => void)[];
};

function db(): DatabaseSync {
  if (store.waDb) return store.waDb;
  const dir = process.env.DATA_DIR || path.join(process.cwd(), "data");
  mkdirSync(dir, { recursive: true });
  // Asked for at runtime: the bundler does not know this newer part of Node.
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  const opened = new DatabaseSync(path.join(dir, "whatsapp.sqlite"));
  // wamid: WhatsApp's id of the incoming message. status: NEW, ANSWERING, ANSWERED, NOTICE (a fixed text was sent), LANGUAGE (about the choice of language), PROFILE
  // (a member's profile was sent), GREETED (only a greeting was answered), MENU (one of our own lists), LIMITED,
  // EXPIRED or ERROR. The answer, Ozonetel's id for it (waid) and its delivery are on the last of the messages answered together.
  opened.exec(`PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS ask (
      id INTEGER PRIMARY KEY, wamid TEXT NOT NULL UNIQUE, phone TEXT NOT NULL, kind TEXT NOT NULL, question TEXT NOT NULL,
      answer TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'NEW', waid TEXT NOT NULL DEFAULT '',
      delivery TEXT NOT NULL DEFAULT '', error TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL, answered_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS language (phone TEXT PRIMARY KEY, code TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS ask_phone ON ask (phone, at);
    CREATE INDEX IF NOT EXISTS ask_waid ON ask (waid);
    -- When a number last got its member's profile, and the message (ask.id) that was answered with "which member are you?".
    CREATE TABLE IF NOT EXISTS welcome (phone TEXT PRIMARY KEY, at INTEGER NOT NULL, choice INTEGER NOT NULL DEFAULT 0);`);
  // choices: what could be tapped or chosen by its number under the answer, in that order, as JSON.
  if (!opened.prepare("PRAGMA table_info(ask)").all().some((c) => c.name === "choices")) opened.exec("ALTER TABLE ask ADD COLUMN choices TEXT NOT NULL DEFAULT ''");
  // name, diary: of the member who writes; empty for a shared number until one is chosen, null when not looked up yet.
  for (const column of ["name", "diary"]) {
    if (!opened.prepare("PRAGMA table_info(welcome)").all().some((c) => c.name === column)) opened.exec(`ALTER TABLE welcome ADD COLUMN ${column} TEXT`);
  }
  store.waDb = opened;
  // Left half done when the server stopped: answered now if still fresh.
  opened.prepare("UPDATE ask SET status = CASE WHEN at > ? THEN 'NEW' ELSE 'EXPIRED' END WHERE status IN ('NEW', 'ANSWERING')").run(Date.now() - TOO_OLD);
  for (const r of opened.prepare("SELECT DISTINCT phone FROM ask WHERE status = 'NEW'").all()) startAnswering(String(r.phone));
  return opened;
}

/** The language this person chose for the answers; undefined if they never did, or chose one that is no longer offered. */
export function chosenLanguage(phone: string): BotLanguage | undefined {
  const code = db().prepare("SELECT code FROM language WHERE phone = ?").get(phone)?.code;
  return LISTED_LANGUAGES.find((c) => c === code);
}

/** Keeps the messages and starts answering them; returns before the answers are written. */
export function takeIncoming(messages: Incoming[]): void {
  if (!isOn()) return console.log(`whatsapp: ${messages.length} incoming, not answered: the bot is off`);
  const only = onlyNumbers();
  db().prepare("DELETE FROM ask WHERE at < ?").run(Date.now() - 30 * DAY);
  for (const m of messages) {
    if (only.length && !only.includes(m.phone)) {
      console.log("whatsapp: incoming from a number not on the trial list, not answered");
      continue;
    }
    if (Date.now() - m.at > TOO_OLD) {
      console.log("whatsapp: incoming older than 30 minutes, not answered");
      continue;
    }
    // Our own answer coming back must never be answered, or the bot would talk to itself.
    const mine = m.kind === "text" && db().prepare("SELECT answer FROM ask WHERE phone = ? AND answer <> '' ORDER BY id DESC LIMIT 5").all(m.phone).some((r) => m.body.includes(String(r.answer).slice(0, 60)) && String(r.answer).length > 20);
    if (mine || NEXT_HEADINGS.some((x) => m.body.startsWith(x)) || (m.body.startsWith("🌐 ") && m.body !== LANGUAGE_CHOICE.title) || Object.values(TEXTS).some((t) => [t.onlyText, t.sorry, t.slow, `💬 *${t.more}*`, `👇 ${t.book}`].some((x) => x && m.body.startsWith(x)))) {
      console.log("whatsapp: our own answer came back, not answered");
      continue;
    }
    const { changes } = db().prepare("INSERT OR IGNORE INTO ask (wamid, phone, kind, question, at) VALUES (?, ?, ?, ?, ?)").run(m.id, m.phone, m.kind, meant(m), Date.now());
    if (changes) startAnswering(m.phone);
  }
}

/**
 * The whole message behind a choice: a tapped one, of which only the title or the id came back, or a number, which counts in
 * the latest list this person was sent. When a later answer had no list, a number is left to Claude, as other messages are.
 */
function meant(m: Incoming): string {
  if (m.kind !== "text") return m.body;
  const number = m.tap ? 0 : numberIn(m.body);
  if (number) {
    const latest = db().prepare("SELECT choices FROM ask WHERE phone = ? AND (choices <> '' OR answer <> '') ORDER BY id DESC LIMIT 1").get(m.phone)?.choices;
    return (latest ? (JSON.parse(String(latest)) as Choice[])[number - 1]?.id : undefined) ?? m.body;
  }
  const rows = db().prepare("SELECT choices FROM ask WHERE phone = ? AND choices <> '' ORDER BY id DESC LIMIT 5").all(m.phone);
  const choices = rows.flatMap((r) => JSON.parse(String(r.choices)) as Choice[]);
  // WhatsApp's list shows at most 24 characters of a title.
  const found = choices.find((c) => c.id === m.tap) ?? choices.find((c) => c.title === m.body || (m.body.endsWith("…") && c.title.startsWith(m.body.slice(0, -1))));
  return found?.id ?? m.body;
}

/** One number at a time gets one answer at a time, so a second message waits for the first answer. */
function startAnswering(phone: string): void {
  const busy = (store.waBusy ??= new Map());
  if (busy.has(phone)) return void busy.set(phone, true);
  busy.set(phone, false);
  void (async () => {
    try {
      do {
        busy.set(phone, false);
        await new Promise((done) => setTimeout(done, 2000)); // people often split one question over several messages
        await turn(() => answerNew(phone));
      } while (busy.get(phone));
    } catch (error) {
      console.error("whatsapp: answering stopped:", error);
    } finally {
      busy.delete(phone);
    }
  })();
}

/** At most AT_ONCE answers are being written at any time. */
async function turn(work: () => Promise<void>): Promise<void> {
  const waiting = (store.waWaiting ??= []);
  if ((store.waActive ?? 0) >= AT_ONCE) await new Promise<void>((go) => waiting.push(go));
  else store.waActive = (store.waActive ?? 0) + 1;
  try {
    await work();
  } finally {
    const next = waiting.shift();
    if (next) next(); // takes over this place
    else store.waActive = (store.waActive ?? 1) - 1;
  }
}

async function answerNew(phone: string): Promise<void> {
  const rows = db().prepare("SELECT * FROM ask WHERE phone = ? AND status = 'NEW' ORDER BY id").all(phone) as unknown as AskRow[];
  if (!rows.length) return;
  const ids = rows.map((r) => r.id);
  const last = ids[ids.length - 1];
  const mark = (status: string) => ids.forEach((id) => db().prepare("UPDATE ask SET status = ?, answered_at = ? WHERE id = ?").run(status, Date.now(), id));
  mark("ANSWERING");

  const finish = async (status: string, message: string | Reply, problem = "") => {
    const { messages, answer, choices }: Omit<Reply, "language"> = typeof message === "string" ? { messages: message ? [{ text: message }] : [], answer: "", choices: [] } : message;
    let sent: Sent | null = null;
    // Making a clip takes some seconds: begun while the words go out. It is kept, so sending finds it.
    const clip = messages.find((m) => m.video)?.video;
    if (clip && here()) void clipOf(clip.id, clip.start);
    for (const one of messages) {
      const now = await sendMessage(phone, one);
      // The first one holds the answer; the rest only make tapping possible.
      if (!sent) sent = now;
      else if (now.error) console.error(`whatsapp: Ozonetel did not take the choices: ${now.error}`);
      if (sent.error) break;
    }
    if (sent?.error) console.error(`whatsapp: Ozonetel did not take the answer: ${sent.error}`);
    mark(sent?.error ? "ERROR" : status);
    db().prepare("UPDATE ask SET answer = ?, choices = ?, waid = ?, delivery = ?, error = ? WHERE id = ?").run(answer, choices.length ? JSON.stringify(choices) : "", sent?.id ?? "", sent?.id ? "QUEUED" : "", (problem || sent?.error || "").slice(0, 500), last);
  };

  try {
    if (!isOn()) return await finish("EXPIRED", "");
    const recent = db().prepare("SELECT * FROM ask WHERE phone = ? AND at > ? ORDER BY id").all(phone, Date.now() - DAY) as unknown as AskRow[];
    const hour = recent.filter((r) => r.at > Date.now() - HOUR);
    const question = rows.filter((r) => r.kind === "text").map((r) => r.question).join("\n").slice(-1500);
    const chosen = chosenLanguage(phone);
    // Told once an hour, then silent: this also ends a loop with another automatic replier.
    if (hour.length > HOUR_LIMIT || recent.length > DAY_LIMIT) return await finish("LIMITED", hour.some((r) => r.status === "LIMITED") ? "" : notice("slow", question, chosen));
    if (!question) return await finish("NOTICE", hour.some((r) => r.status === "NOTICE") ? "" : withMenu(notice("onlyText", "", chosen), canTap(phone)));

    const test = canTap(phone) ? await buttonTest(phone, question) : "";
    if (test) return await finish("LANGUAGE", test);

    const asked = languageAsked(question);
    if (asked === "list") return await finish("LANGUAGE", languageMenu());
    if (asked === "auto") {
      db().prepare("DELETE FROM language WHERE phone = ?").run(phone);
      return await finish("LANGUAGE", AUTO_CONFIRMED);
    }
    if (asked) {
      db().prepare("INSERT INTO language (phone, code, at) VALUES (?, ?, ?) ON CONFLICT (phone) DO UPDATE SET code = excluded.code, at = excluded.at").run(phone, asked, Date.now());
      return await finish("LANGUAGE", languageConfirmed(asked, profilesFor(phone), canTap(phone)));
    }

    // Only for those of WHATSAPP_BUTTONS, so that a trial changes nothing for the others.
    const menu = canTap(phone) ? pageAsked(question) : undefined;
    if (menu) return await finish("MENU", await menuPage(menu.page, chosen ?? (question === MENU_CHOICE.id ? lastLanguage(recent) : menu.language), profilesFor(phone)));

    const program = canTap(phone) ? programAsked(question) : undefined;
    if (program) {
      const language = chosen ?? lastLanguage(recent);
      const { text, choices } = await programCard(language, program, toHere(`${SITE_URL}/upcoming-program/`));
      return await finish("MENU", pick(text, choices, language));
    }

    const started = Date.now();
    const profile = await sendProfile(phone, question, ids[0], last);
    if (profile) return await finish("PROFILE", profile);

    /** By name in every answer: people looked for it. Added only here: Claude is not told the name. */
    const withName = async (reply: Reply) => {
      const { name, diary } = await writer(phone, started);
      if (!name) return reply;
      const hello = byName(name, diary, reply.language);
      const [first, ...rest] = reply.messages;
      return { ...reply, messages: [{ ...first, text: `${hello}\n\n${first.text}`, ...(first.plain ? { plain: `${hello}\n\n${first.plain}` } : {}) }, ...rest] };
    };
    const hello = isGreeting(question) ? greeting(chosen ?? languageOf(question), profilesFor(phone), canTap(phone), !chosen) : null;
    if (hello) return await finish("GREETED", await withName(hello));

    const month = monthAsked(question);
    if (month) return await finish("ANSWERED", await withName(await monthReply(month, chosen ?? month.language)));

    const before = recent.filter((r) => ["ANSWERED", "PROFILE"].includes(r.status) && r.kind === "text").slice(-6);
    const history = before.flatMap((r): Turn[] => [{ role: "user", content: r.question }, ...(r.answer ? [{ role: "assistant" as const, content: fromHere(r.answer) }] : [])]);
    let raw = "";
    try {
      if (overDailyLimit()) throw new Error("the daily limit of questions is reached");
      raw = await new Response(await writeAnswer(cleanTurns([...history, { role: "user", content: question }]), undefined, { bookings: true, language: chosen && answerIn(chosen), member: profilesFor(phone) ? () => ownRecord(phone) : undefined })).text();
      // Said in the person's language instead, and not kept as an answer.
      if (raw.startsWith(NO_ANSWER)) throw new Error("Claude gave no answer");
      raw = await checkBookingLinks(raw, languageOfAnswer(raw.split(SOURCES_MARK)[0].replace(/https?:\S+/g, "")) === "hi");
    } catch (e) {
      console.error("whatsapp: no answer:", e);
      return await finish("NOTICE", notice("sorry", question, chosen), e instanceof Error ? e.message : String(e));
    }
    await finish("ANSWERED", await withName(forWhatsApp(raw, !recent.some((r) => r.status === "ANSWERED"), canTap(phone), chosen)));
  } catch (e) {
    mark("ERROR");
    throw e;
  }
}

/** For the numbers of WHATSAPP_BUTTONS: "button test" sends a photo, a video, buttons and a list, and says what Ozonetel took. "" for any other message. */
async function buttonTest(phone: string, said: string): Promise<string> {
  if (!/^buttons? test$/i.test(said.trim())) return "";
  const row = (title: string): Choice => ({ id: title, title });
  const clip = here() ? await clipOf("a-z7F2wkIfI", 120) : null; // one of our own copies
  const sent = {
    Video: clip ? await sendVideo(phone, here() + clip, "Test video") : { error: "the clip could not be made" },
    Photo: await sendPicture(phone, `${here() || SITE_URL}/photos/ashram-garden.jpg`, "Test photo"),
    Buttons: await sendChoices(phone, { text: "Test buttons", choices: [row("My profile"), row("Language")], plain: "Test buttons, sent as text" }),
    List: await sendChoices(phone, { text: "Test list", choices: [row("My profile"), row("Language"), row("Hindi"), row("English")], plain: "Test list, sent as text" }),
  };
  const lines = Object.entries(sent).map(([what, { error, refused }]) => {
    const problem = refused ?? error;
    if (problem) console.error(`whatsapp: button test, ${what}: ${problem}`);
    return `${what}: ${problem ? `not taken (${problem.slice(0, 200)})` : "sent"}`;
  });
  return `${lines.join("\n")}\n\nPlease check that you see each one that was sent, and tap a button.`;
}

/** The language of what this person last wrote in words of their own: some buttons send the same for everyone. */
function lastLanguage(recent: AskRow[]): BotLanguage {
  const said = recent.filter((r) => r.kind === "text" && !isButton(r.question) && r.status !== "ANSWERING").at(-1);
  return menuLanguage(said ? languageOf(said.question) : "en");
}

const NOBODY = { name: "", diary: "" };
/** The member who writes, by name and diary number; empty for others, for a shared number until one is chosen, and when the welcome has just said it. */
async function writer(phone: string, started: number): Promise<{ name: string; diary: string }> {
  if (!profilesFor(phone)) return NOBODY;
  const seen = db().prepare("SELECT at, name, diary FROM welcome WHERE phone = ?").get(phone) as { at: number; name: string | null; diary: string | null } | undefined;
  if (!seen || seen.at >= started) return NOBODY;
  if (seen.name !== null && seen.diary !== null) return { name: seen.name, diary: seen.diary };
  try {
    // Welcomed before these were kept. Of a shared number the one chosen may be known by name only.
    const members = await membersByPhone(phone);
    const member = members.length === 1 ? members[0] : members.find((m) => nameOf(m) === seen.name);
    const found = member ? { name: nameOf(member), diary: diaryOf(member) } : NOBODY;
    db().prepare("UPDATE welcome SET name = ?, diary = ? WHERE phone = ?").run(found.name, found.diary, phone);
    return found;
  } catch (e) {
    console.error("whatsapp: no member name:", e instanceof Error ? e.message : e);
    return NOBODY;
  }
}

/** For Claude: the record of the member who writes, found by their number alone. */
async function ownRecord(phone: string): Promise<string> {
  const members = await membersByPhone(phone);
  if (!members.length) return "The number they write from is not on an active member's record. If they are a member, the ashram team can add this number. For someone new, the path begins with Siddharth Dhyan Yoga.";
  const name = members.length > 1 ? db().prepare("SELECT name FROM welcome WHERE phone = ?").get(phone)?.name : undefined;
  const same = members.length > 1 ? members.filter((m) => name && nameOf(m) === name) : members;
  if (same.length !== 1) return "Several members share the number they write from, and it is not known which of them is asking. Say so, and ask them to write \"my profile\" and choose their name first. Tell them nothing about a record.";
  return recordOf(same[0]);
}

const WELCOME_AGAIN = 30 * DAY;

/**
 * Sends a member their profile: with their first message, again after 30 days, and whenever they ask for it. Answers what to
 * keep of it when nothing else is left to answer (they only greeted us or asked for it), else null. Never throws: without the
 * CRM the question is answered as for anyone, and the welcome comes with a later message.
 */
async function sendProfile(phone: string, question: string, firstId: number, lastId: number): Promise<Reply | null> {
  if (!profilesFor(phone)) return null;
  try {
    const seen = db().prepare("SELECT at, choice FROM welcome WHERE phone = ?").get(phone) as { at: number; choice: number } | undefined;
    const previous = db().prepare("SELECT MAX(id) AS id FROM ask WHERE phone = ? AND id < ?").get(phone, firstId) as { id: number | null };
    const chosen = choiceIn(question, Boolean(seen?.choice) && seen?.choice === previous.id);
    const asked = asksProfile(question);
    if (!asked && !chosen && seen && seen.at > Date.now() - WELCOME_AGAIN) return null;

    const members = await membersByPhone(phone);
    if (!members.length) return null;
    const only = asked || Boolean(chosen) || isGreeting(question);
    const lang = chosenLanguage(phone) ?? languageOf(question);
    const remember = (choice: number, name: string, diary: string) => db().prepare("INSERT INTO welcome (phone, at, choice, name, diary) VALUES (?, ?, ?, ?, ?) ON CONFLICT (phone) DO UPDATE SET at = excluded.at, choice = excluded.choice, name = excluded.name, diary = excluded.diary").run(phone, Date.now(), choice, name, diary);
    const member = members.length === 1 ? members[0] : members[chosen - 1];
    if (!member && !only) return null; // several members share the number: asked when they greet us, not in the middle of a question
    // A welcome begins with Samarthguru's photo; a profile someone asks for does not.
    if (!asked && !chosen && here()) {
      const { guru } = ANSWER_LANGUAGES[(LANGUAGE_CODES.includes(lang as AnswerLanguage) ? lang : "en") as AnswerLanguage];
      const { error } = await sendPicture(phone, here() + GURU_PHOTO, only ? helpText(lang, false) : `🙏 ${guru}`);
      if (error) console.error(`whatsapp: Ozonetel did not take Samarthguru's photo: ${error}`);
      if (only && canTap(phone) && !chosenLanguage(phone)) await sendMessage(phone, LANGUAGE_BUTTONS);
    }
    if (!member) {
      const family = familyMessage(members, lang);
      const sent = await sendMessage(phone, family);
      if (sent.error) throw new Error(sent.error);
      remember(lastId, "", "");
      // Kept without the names, because what is kept goes to Claude with the next question.
      return { messages: [], answer: family.text, choices: family.choices, language: lang };
    }
    const profile = await profileOf(member, lang);
    // The photo goes on its own: if WhatsApp does not take it, the words still arrive.
    if (profile.photo) {
      const { error } = await sendPicture(phone, profile.photo.url, profile.photo.caption);
      if (error) console.error(`whatsapp: Ozonetel did not take a member's photo: ${error}`);
    }
    // With a question to answer as well, the answer brings its own choices.
    const tap = only && canTap(phone);
    const sent = await sendText(phone, tap ? profile.short : only ? profile.numbered : profile.text);
    if (sent.error) throw new Error(sent.error);
    remember(0, nameOf(member), diaryOf(member));
    if (!only) return null;
    if (tap) {
      const { error } = await sendMessage(phone, profile.next);
      if (error) console.error(`whatsapp: Ozonetel did not take a member's next programs: ${error}`);
    }
    return { messages: [], answer: profile.context, choices: profile.next.choices, language: lang };
  } catch (e) {
    console.error("whatsapp: no member profile:", e instanceof Error ? e.message : e);
    return null;
  }
}

async function sendMessage(phone: string, { text, plain = text, choices, picture, video, pin }: Message): Promise<Sent> {
  if (pin) return sendPin(phone, pin);
  if (video && here()) {
    const clip = await clipOf(video.id, video.start);
    const sent = clip ? await sendVideo(phone, here() + clip, text) : {};
    if (sent.id) return sent;
    if (sent.error) console.error(`whatsapp: Ozonetel did not take a video, sent as a photo: ${sent.error}`);
  }
  if (picture) {
    const sent = await sendPicture(phone, picture, text);
    if (sent.id) return sent;
    console.error(`whatsapp: Ozonetel did not take a photo, sent as text: ${sent.error}`);
  }
  if (choices) return sendChoices(phone, { text, choices, plain });
  return sendText(phone, text);
}

const RANK = ["QUEUED", "SENT", "DELIVERED", "READ"];
/** The delivery status of an answer. The CRM's own messages bring theirs to the CRM. */
export function applyStatus(body: Json): void {
  const waid = s(body.queue_id);
  const status = s(body.status).toUpperCase();
  if (status === "FAILED") refused(waid);
  const row = waid && (process.env.WHATSAPP_BOT === "on" || store.waDb) ? db().prepare("SELECT id, delivery FROM ask WHERE waid = ?").get(waid) : undefined;
  if (!row) return;
  // Callbacks can come out of order: a later state is never replaced by an earlier one.
  const now = RANK.indexOf(String(row.delivery));
  if (status === "FAILED" ? now >= 2 : RANK.indexOf(status) <= now) return;
  const problem = Array.isArray(body.errors) && isObject(body.errors[0]) ? `${s(body.errors[0].code)} ${s(body.errors[0].title)}`.trim() : "";
  if (status === "FAILED") console.error(`whatsapp: an answer was not delivered: ${problem}`);
  db().prepare("UPDATE ask SET delivery = ?, error = ? WHERE id = ?").run(status, problem, Number(row.id));
}
