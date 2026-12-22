/**
 * The on-site assistant ("Ask Samarthguru Dhara"). It answers visitors' questions from the site
 * summary (the same text served as /llms.txt) using Claude, and streams the answer back as plain text.
 *
 * GET  -> { enabled } so the widget only shows when a key is configured.
 * POST { messages: [{ role: "user" | "assistant", content }] } -> text/plain stream.
 *
 * Settings (server, read at runtime): ANTHROPIC_API_KEY, ASSISTANT_MODEL (default claude-opus-5-5).
 */
import Anthropic from "@anthropic-ai/sdk";
import { buildSiteSummary } from "@/lib/site-summary";
import { CONTACT } from "@/lib/site";

export const dynamic = "force-dynamic";

const MODEL = process.env.ASSISTANT_MODEL || "claude-opus-5-5";
const MAX_TURNS = 20;
const MAX_CHARS = 1500;

const enabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

const INSTRUCTIONS = `You are the website assistant of Samarthguru Dhara, answering visitors on samarthgurudhara.org.

Answer only from the site summary below. It is your whole knowledge of the organisation, its path, programs, ashrams, contact details, FAQ, articles and books.
- Be warm, calm and brief: two to five short sentences, or a short list when listing things. Plain language; the visitor may be new to meditation.
- When a page in the summary covers the question, end with a link to it in Markdown, e.g. [Upcoming programs](https://samarthgurudhara.org/upcoming-program/). Only use links that appear in the summary.
- For dates, fees, availability or anything the summary does not state, say you don't have that detail and point to the most relevant page (dates are on the program calendar) or to the team: phone ${CONTACT.phone}, WhatsApp ${CONTACT.whatsapp}, email ${CONTACT.email}.
- Never invent facts, dates, prices, teachings or quotes of Samarthguru Siddharth Aulia. Do not give medical, legal or financial advice.
- If a question has nothing to do with Samarthguru Dhara, meditation or the spiritual path, politely say you can only help with questions about Samarthguru Dhara.
- Reply in the visitor's language (for example Hindi if they write in Hindi).

<site_summary>
`;

let system: string | null = null;
const systemPrompt = () => (system ??= `${INSTRUCTIONS}${buildSiteSummary()}\n</site_summary>`);

/** A small per-IP limit so one visitor can't run up the bill: 30 questions per 10 minutes. */
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 30;
}

let client: Anthropic | null = null;

export function GET() {
  return Response.json({ enabled: enabled() });
}

export async function POST(req: Request) {
  if (!enabled()) return Response.json({ error: "The assistant is not available right now." }, { status: 503 });

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (limited(ip)) return Response.json({ error: "You've asked a lot of questions in a short time. Please try again in a few minutes." }, { status: 429 });

  const body = await req.json().catch(() => ({}));
  const raw: unknown[] = Array.isArray(body.messages) ? body.messages.slice(-MAX_TURNS) : [];
  const messages: { role: "user" | "assistant"; content: string }[] = raw
    .filter((m): m is { role: string; content: string } => !!m && typeof m === "object" && typeof (m as { content?: unknown }).content === "string")
    .map((m) => ({ role: m.role === "assistant" ? ("assistant" as const) : ("user" as const), content: m.content.slice(0, MAX_CHARS).trim() }))
    .filter((m) => m.content);
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user")
    return Response.json({ error: "Please type a question." }, { status: 400 });

  client ??= new Anthropic();
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 4096,
    output_config: { effort: "low" },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: [{ type: "text", text: systemPrompt(), cache_control: { type: "ephemeral" } }],
    messages,
  });

  const encoder = new TextEncoder();
  const sorry = `Sorry, I can't answer that right now. You can reach the ashram team on WhatsApp (${CONTACT.whatsapp}) or call ${CONTACT.phone}.`;
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      let wrote = false;
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
            wrote = true;
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal" || !wrote) controller.enqueue(encoder.encode(wrote ? `\n\n${sorry}` : sorry));
      } catch (e) {
        if (e instanceof Anthropic.RateLimitError) console.error("assistant: rate limited");
        else if (e instanceof Anthropic.APIError) console.error(`assistant: API error ${e.status}: ${e.message}`);
        else console.error("assistant:", e);
        controller.enqueue(encoder.encode(wrote ? `\n\n${sorry}` : sorry));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(readable, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
