/**
 * Sends the bot's WhatsApp messages through Ozonetel: text, a picture, choices to tap (buttons or a list) and a link button.
 * WhatsApp delivers them only within 24 hours of the person's last message.
 *
 * Settings (server, read at runtime): OZONETEL_API_KEY, OZONETEL_WA_NUMBER, OZONETEL_WA_URL, and
 * WHATSAPP_BUTTONS: who gets tappable messages. Empty or "off" is nobody, "on" is everyone, otherwise phone numbers.
 * Ozonetel has not confirmed how it takes them, and WhatsApp's own form is used, so try them on a trial number first.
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

/** Whether this number gets buttons, lists and link buttons. */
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

/** `address`: a public https address of a JPEG or PNG. */
export const sendPicture = (phone: string, address: string, caption = "") =>
  send(phone, { type: "image", image: { link: address, ...(caption ? { caption: cut(caption, MAX_BODY) } : {}) } });

/**
 * Whether tappable messages are known to arrive. On 2026-12-30 they were queued by Ozonetel but not seen on the phone, and no
 * delivery reports came. While false, the text goes out first and the tappable message after it, so nothing is lost with it.
 * Set to true once Ozonetel's format is known and seen working.
 */
const TAPPABLE_ARRIVES: boolean = false;

async function sendInteractive(phone: string, interactive: Record<string, unknown>, plain: string): Promise<Sent> {
  if (!TAPPABLE_ARRIVES) {
    const text = await sendText(phone, plain);
    if (!text.error) {
      const extra = await send(phone, { type: "interactive", interactive });
      console.log(`whatsapp: a ${interactive.type} message ${extra.error ? `was not taken: ${extra.error}` : "was queued after its text"}`);
    }
    return text;
  }
  const sent = await send(phone, { type: "interactive", interactive });
  if (sent.error) {
    console.error(`whatsapp: Ozonetel did not take a ${interactive.type} message, sent as text: ${sent.error}`);
    return sendText(phone, plain);
  }
  if (instead.size >= 500) instead.delete(instead.keys().next().value!);
  instead.set(sent.id!, { phone, plain });
  return sent;
}

/** Up to three short choices as buttons, more or longer ones as a list that opens with `button`. `plain` goes to people who don't get these. */
export async function sendChoices(phone: string, { text, choices, button = "See options", plain }: { text: string; choices: Choice[]; button?: string; plain: string }): Promise<Sent> {
  const seen = new Set<string>();
  const unique = choices.filter((c) => c.title && !seen.has(c.title) && seen.add(c.title)).slice(0, MAX_ROWS);
  if (!canTap(phone) || !unique.length || text.length > MAX_BODY) return sendText(phone, plain);
  const asButtons = unique.length <= MAX_BUTTONS && unique.every((c) => c.title.length <= BUTTON_TITLE);
  const action = asButtons
    ? { buttons: unique.map((c) => ({ type: "reply", reply: { id: c.id.slice(0, 200), title: c.title } })) }
    : {
        button: cut(button, BUTTON_TITLE),
        sections: [{ rows: unique.map((c) => ({ id: c.id.slice(0, 200), title: cut(c.title, ROW_TITLE), ...(c.description ? { description: cut(c.description, ROW_DESCRIPTION) } : {}) })) }],
      };
  return sendInteractive(phone, { type: asButtons ? "button" : "list", body: { text }, action }, plain);
}

/** A button that opens a web page. */
export async function sendLink(phone: string, { text, label, url, plain }: { text: string; label: string; url: string; plain: string }): Promise<Sent> {
  if (!canTap(phone) || text.length > MAX_BODY) return sendText(phone, plain);
  return sendInteractive(phone, { type: "cta_url", body: { text }, action: { name: "cta_url", parameters: { display_text: cut(label, BUTTON_TITLE), url } } }, plain);
}

/** Called with the id of a message that WhatsApp refused: a tappable one is sent again as text, once. */
export function refused(id: string): void {
  const message = instead.get(id);
  if (!message) return;
  instead.delete(id);
  console.error("whatsapp: a tappable message was refused, sent again as text");
  void sendText(message.phone, message.plain);
}
