/**
 * Sends the bot's WhatsApp messages through Ozonetel: text, a picture and choices to tap (buttons or a list).
 * WhatsApp delivers them only within 24 hours of the person's last message.
 *
 * Settings (server, read at runtime): OZONETEL_API_KEY, OZONETEL_WA_NUMBER, OZONETEL_WA_URL, and
 * WHATSAPP_BUTTONS: who gets pictures and tappable messages. Empty or "off" is nobody, "on" is everyone, otherwise phone
 * numbers. Even they get them only after "button test" on such a phone has shown which form arrives (whatsapp-bot.ts).
 * Everyone else gets the same as text.
 * WHATSAPP_CALLBACK_BASE: this site's public address. With it Ozonetel is asked to report each message's delivery to
 * /api/whatsapp/, and a tappable message that WhatsApp refuses is sent again as text (none had come by 2026-12-30).
 */
import "server-only";

export type Sent = { id?: string; error?: string };
/** `id` comes back when the choice is tapped (at most 200 characters). */
export type Choice = { id: string; title: string; description?: string };

/** With the country code: a number written without it is taken for an Indian one. */
export const fullNumber = (n: string) => n.replace(/\D/g, "").replace(/^0?([6-9]\d{9})$/, "91$1");
export const numberList = (list = "") => list.split(",").map(fullNumber).filter(Boolean);
export const businessNumber = () => (process.env.OZONETEL_WA_NUMBER || "").replace(/\D/g, "");

/** Whether this number gets pictures, buttons and lists. */
export function canTap(phone: string): boolean {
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

/* ---- Ozonetel's own form for pictures, buttons and lists ---- */

/**
 * How Ozonetel's web chat writes a picture, buttons and a list (captured by the owner, 2026-12-30): { type, body }. Its send API has no
 * public guide and answers "queued" to any form, so where that goes in our request is found out on a phone (formTest in
 * whatsapp-bot.ts): these are the places it may have.
 */
const FORMS: ((type: string, body: Record<string, unknown>) => Record<string, unknown>)[] = [
  (type, body) => ({ type, message: body }), // as our text messages have it, which arrive
  (type, body) => ({ type, body }),
  (type, body) => ({ type, message: { type, body } }),
  (type, body) => ({ data: [{ type, body }] }),
];
export const FORM_COUNT = FORMS.length;

export type Kind = "photo" | "buttons" | "list";
/** The form of each kind that was seen on a phone, 1 to FORM_COUNT. A kind without one is not used. On globalThis: each API route has its own copy of this module. */
export const seenForms: Partial<Record<Kind, number>> = ((globalThis as { waForms?: Partial<Record<Kind, number>> }).waForms ??= {});

const pictureBody = (address: string, caption: string) => ({ mime_type: "image", link: address, caption: cut(caption, MAX_BODY) });
/** Buttons are straight in the body, the rows of a list in a section with a title. */
function choicesBody(kind: "buttons" | "list", text: string, choices: Choice[]) {
  const row = (c: Choice, max: number) => ({ description: kind === "list" ? cut(c.description ?? "", ROW_DESCRIPTION) : "", id: c.id.slice(0, 200), title: cut(c.title, max) });
  if (kind === "buttons") return { type: "button", title: text, choices: choices.map((c) => row(c, BUTTON_TITLE)) };
  const heading = cut(text.split("\n").pop()!.replace(/[*_~`]/g, "").trim() || "…", ROW_TITLE);
  return { type: "list", title: text, sections: [{ title: heading, choices: choices.map((c) => row(c, ROW_TITLE)) }] };
}

/** For finding the form: sends one in form `n`, whatever is known. */
export const tryPicture = (phone: string, n: number, address: string, caption: string) => send(phone, FORMS[n - 1]("image", pictureBody(address, caption)));
export const tryChoices = (phone: string, n: number, kind: "buttons" | "list", text: string, choices: Choice[]) => send(phone, FORMS[n - 1]("interactive", choicesBody(kind, text, choices)));

/** `address`: a public https address of a JPEG or PNG. Sent only to those who get buttons, once pictures were seen to arrive. */
export async function sendPicture(phone: string, address: string, caption = ""): Promise<Sent> {
  return seenForms.photo && canTap(phone) ? tryPicture(phone, seenForms.photo, address, caption) : {};
}

/** Up to three short choices as buttons, more or longer ones as a list. `plain` goes to people who don't get these, and while their form is not known. */
export async function sendChoices(phone: string, { text, choices, plain }: { text: string; choices: Choice[]; plain: string }): Promise<Sent> {
  const seen = new Set<string>();
  const unique = choices.filter((c) => c.title && !seen.has(c.title) && seen.add(c.title)).slice(0, MAX_ROWS);
  const kind = unique.length <= MAX_BUTTONS && unique.every((c) => c.title.length <= BUTTON_TITLE) ? "buttons" : "list";
  const form = seenForms[kind];
  if (!canTap(phone) || !form || !unique.length || text.length > MAX_BODY) return sendText(phone, plain);
  const sent = await tryChoices(phone, form, kind, text, unique);
  if (sent.error) {
    console.error(`whatsapp: Ozonetel did not take ${kind}, sent as text: ${sent.error}`);
    return sendText(phone, plain);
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
