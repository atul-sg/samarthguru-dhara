/**
 * POST /api/whatsapp/?t=<WHATSAPP_CALLBACK_TOKEN>: what Ozonetel sends for the WhatsApp business number. That is the messages
 * people write, which Ask Samarthguru answers in the background (src/lib/whatsapp-bot.ts), and the delivery status of our
 * answers. Always answers 200 at once, as Ozonetel asks, so that nothing is sent again and again.
 */
import { createHash, timingSafeEqual } from "node:crypto";
import { applyStatus, readIncoming, shape, takeIncoming } from "@/lib/whatsapp-bot";

export const dynamic = "force-dynamic";

const digest = (text: string) => createHash("sha256").update(text).digest();
const received = () => Response.json({ status: "received" });
const MAX_BODY = 1_000_000;

/** JSON, or a form whose values may be JSON. */
function readBody(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    if (!raw.includes("=")) return null;
    return Object.fromEntries(
      [...new URLSearchParams(raw)].map(([k, v]) => {
        try {
          return [k, /^\s*[[{]/.test(v) ? JSON.parse(v) : v];
        } catch {
          return [k, v];
        }
      }),
    );
  }
}

export async function POST(req: Request) {
  const token = process.env.WHATSAPP_CALLBACK_TOKEN || "";
  if (token.length < 24 || !timingSafeEqual(digest(new URL(req.url).searchParams.get("t") || ""), digest(token))) {
    console.warn("whatsapp: callback without the right token ignored");
    return received();
  }
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return received();
    const body = readBody(raw);
    const { messages, statuses, ignored } = readIncoming(body);
    if (messages.length) takeIncoming(messages.slice(0, 100));
    for (const one of statuses.slice(0, 500)) applyStatus(one);
    // Ozonetel does not document how incoming messages look: the field names, never the contents, of one we cannot read.
    if (!messages.length && !statuses.length && !ignored) console.warn(`whatsapp: callback not understood: ${shape(body)}`);
  } catch (e) {
    console.error("whatsapp: callback failed:", e);
  }
  return received();
}
