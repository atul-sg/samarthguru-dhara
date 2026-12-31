/**
 * Sends the bot's WhatsApp messages through Ozonetel: text, a picture and choices to tap (buttons or a list).
 * WhatsApp delivers them only within 24 hours of the person's last message.
 *
 * Settings (server, read at runtime): OZONETEL_API_KEY, OZONETEL_WA_NUMBER, OZONETEL_WA_URL for text, and for pictures and choices
 * to tap, which go through another address of Ozonetel (its "WhatsApp Messaging API" guide, v1.0):
 * OZONETEL_WA_PHONE_ID: WhatsApp's id of the business number (Meta's "Phone number ID"). Without it everyone gets text.
 * The same API key works there, as the Authorization header (tried 2026-12-31). OZONETEL_WA_WIDGET_URL: only for tests.
 * WHATSAPP_BUTTONS: who gets them. Empty or "off" is nobody, "on" is everyone, otherwise phone numbers. Such a phone can write
 * "button test" to try them (whatsapp-bot.ts). Everyone else gets the same as text.
 * WHATSAPP_CALLBACK_BASE: this site's public address. With it Ozonetel is asked to report each message's delivery to
 * /api/whatsapp/, and a tappable message that WhatsApp refuses is sent again as text (none had come by 2026-12-30).
 */
import "server-only";

/** refused: why the tappable form of a message was not taken, when it went out as text instead. */
export type Sent = { id?: string; error?: string; refused?: string };
/** `id` comes back when the choice is tapped (at most 200 characters). */
export type Choice = { id: string; title: string; description?: string };

/** With the country code: a number written without it is taken for an Indian one. */
export const fullNumber = (n: string) => n.replace(/\D/g, "").replace(/^0?([6-9]\d{9})$/, "91$1");
export const numberList = (list = "") => list.split(",").map(fullNumber).filter(Boolean);
export const businessNumber = () => (process.env.OZONETEL_WA_NUMBER || "").replace(/\D/g, "");

/** Whether this number gets pictures, buttons and lists. */
export function canTap(phone: string): boolean {
  if (!process.env.OZONETEL_WA_PHONE_ID) return false;
  const who = (process.env.WHATSAPP_BUTTONS || "").trim().toLowerCase();
  return who === "on" || numberList(who).includes(phone);
}

/* WhatsApp's limits, in characters. */
export const MAX_BODY = 1024; // text of a tappable message
const MAX_BUTTONS = 3;
const MAX_ROWS = 10;
const BUTTON_TITLE = 20;
const ROW_TITLE = 24;
const ROW_DESCRIPTION = 72;

const cut = (text: string, max: number) => (text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`);

/** The text to send instead, by Ozonetel's id of the tappable message. On globalThis: each API route has its own copy of this module. */
const instead = ((globalThis as { waInstead?: Map<string, { phone: string; plain: string }> }).waInstead ??= new Map());

function callbackUrl(): string | undefined {
  const base = (process.env.WHATSAPP_CALLBACK_BASE || "").replace(/\/+$/, "");
  const token = process.env.WHATSAPP_CALLBACK_TOKEN;
  return base && token ? `${base}/api/whatsapp/?t=${encodeURIComponent(token)}` : undefined;
}

/** Never throws. An id means that Ozonetel took the message, not that it was delivered. */
async function send(phone: string, content: Record<string, unknown>): Promise<Sent> {
  try {
    const res = await fetch(process.env.OZONETEL_WA_URL || "https://in1-ccaaspro.ozonetel.com/whatsApp_API/v1/WhatsAppSendOzoneV2/reply", {
      method: "POST",
      headers: { apikey: process.env.OZONETEL_API_KEY || "", "Content-Type": "application/json" },
      body: JSON.stringify({ kookoo_id: `OZNTLWA:${businessNumber()}`, recipient: { id: phone }, ...content, callback_url: callbackUrl() }),
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
    const data = await res.json().catch(() => null);
    const one = Array.isArray(data) ? data[0] : data;
    if (res.ok && one?.status === "success" && one.id) return { id: String(one.id) };
    return { error: `${one?.code ?? res.status} ${one?.message ?? "refused"}` };
  } catch (e) {
    return { error: `could not reach Ozonetel: ${e instanceof Error ? e.message : e}` };
  }
}

export const sendText = (phone: string, text: string) => send(phone, { type: "text", message: { text } });

/* ---- Pictures, buttons and lists ---- */

/** Never throws. Here the id is WhatsApp's own: it has checked the message, unlike with text. A refusal can come with HTTP 200. */
async function sendWidget(phone: string, item: Record<string, unknown>): Promise<Sent> {
  try {
    const res = await fetch(process.env.OZONETEL_WA_WIDGET_URL || "https://in1-ccaaspro.ozonetel.com/api/chat/WhatsAppAPIClient/sendMessage", {
      method: "POST",
      headers: { Authorization: process.env.OZONETEL_API_KEY || "", "Content-Type": "application/json" },
      body: JSON.stringify({ recipient: { number: phone, phone_id: process.env.OZONETEL_WA_PHONE_ID }, data: [item] }),
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
    const data = await res.json().catch(() => null);
    const one = Array.isArray(data) ? data[0] : data;
    const id = one?.messages?.[0]?.id;
    if (res.ok && id) return { id: String(id) };
    const problem = one?.error ?? one;
    return { error: `${problem?.code ?? res.status} ${problem?.message ?? `no message id, fields: ${Object.keys(one ?? {}).join() || "none"}`}` };
  } catch (e) {
    return { error: `could not reach Ozonetel: ${e instanceof Error ? e.message : e}` };
  }
}

/** `address`: a public https address of a JPEG or PNG. Nothing is sent to those who don't get buttons. */
export async function sendPicture(phone: string, address: string, caption = ""): Promise<Sent> {
  if (!canTap(phone)) return {};
  return sendWidget(phone, { type: "Image1", link: address, mime_type: /\.png(\?|$)/i.test(address) ? "image/png" : "image/jpeg", caption: cut(caption, MAX_BODY) });
}

/** `address`: a public https address of an MP4 that WhatsApp plays (src/lib/whatsapp-clip.ts). */
export async function sendVideo(phone: string, address: string, caption: string): Promise<Sent> {
  return canTap(phone) ? sendWidget(phone, { type: "Video", mediaid: "", link: address, mime_type: "video/mp4", caption: cut(caption, MAX_BODY) }) : {};
}

export type Pin = { latitude: string; longitude: string; name: string; address: string };
/** A place on the map. Nothing is sent to those who don't get buttons. */
export async function sendPin(phone: string, pin: Pin): Promise<Sent> {
  return canTap(phone) ? sendWidget(phone, { type: "Location", ...pin }) : {};
}

function choicesItem(text: string, choices: Choice[]): Record<string, unknown> {
  const id = (c: Choice) => c.id.slice(0, 200);
  if (choices.length <= MAX_BUTTONS && choices.every((c) => c.title.length <= BUTTON_TITLE)) {
    return { type: "Menu", menu: { type: "button", title: text, choices: choices.map((c) => ({ id: id(c), title: c.title })) } };
  }
  // The last line often says what the choices are for: if short, it is also on the button that opens the list.
  const last = text.split("\n").pop()!.replace(/[*_~`]/g, "").trim();
  const heading = last && last.length <= BUTTON_TITLE ? last : "☰ Menu";
  const rows = choices.map((c) => ({ id: id(c), title: cut(c.title, ROW_TITLE), ...(c.description ? { description: cut(c.description, ROW_DESCRIPTION) } : {}) }));
  return { type: "List", list: { body: text, button: heading, sections: [{ title: heading, rows }] } };
}

/** Up to three short choices as buttons, more or longer ones as a list. `plain` goes to people who don't get these, and when Ozonetel refuses them. */
export async function sendChoices(phone: string, { text, choices, plain }: { text: string; choices: Choice[]; plain: string }): Promise<Sent> {
  const seen = new Set<string>();
  const unique = choices.filter((c) => c.title && !seen.has(c.title) && seen.add(c.title)).slice(0, MAX_ROWS);
  if (!canTap(phone) || !unique.length || text.length > MAX_BODY) return sendText(phone, plain);
  const sent = await sendWidget(phone, choicesItem(text, unique));
  if (sent.error) {
    console.error(`whatsapp: Ozonetel did not take the choices, sent as text: ${sent.error}`);
    return { ...(await sendText(phone, plain)), refused: sent.error };
  }
  if (instead.size >= 500) instead.delete(instead.keys().next().value!);
  instead.set(sent.id!, { phone, plain });
  return sent;
}

/** Called with the id of a message that WhatsApp refused: a tappable one is sent again as text, once. */
export function refused(id: string): void {
  const message = instead.get(id);
  if (!message) return;
  instead.delete(id);
  console.error("whatsapp: a tappable message was refused, sent again as text");
  void sendText(message.phone, message.plain);
}
