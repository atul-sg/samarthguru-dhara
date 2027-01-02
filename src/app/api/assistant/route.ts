/**
 * The on-site assistant, "Ask Samarthguru"; the answers are written in src/lib/ask.ts.
 *
 * GET  -> { enabled, services } so the widget only shows when a key is configured; services: its menu in each language.
 * POST { messages: [{ role: "user" | "assistant", content }], language? } -> text/plain stream: the answer, with [n]
 *   after what a video supports, then a line "###" and follow-up questions, then SOURCES_MARK and the videos as JSON.
 *   With services: true (the chat on this site) it can also look up programs, rooms, centres and guides, the lines after
 *   ### are "label | message", and the site language comes as `site`. A tap in the menu is answered with a MenuReply as JSON.
 *
 * The members' app (app.samarthgurudhara.org) has the same chat and asks here from the phone's browser, hence the CORS
 * headers: a change to this contract must suit the app too (components/AskChat.tsx and lib/ask-reply.ts in atul-sg/member-pwa). Its versions before 2027-01-02 don't send services.
 */
import { MEMBER_LOGIN_URL } from "@/lib/site";
import { menuReply, services, withCheckedLinks } from "@/lib/site-chat";
import { cleanTurns, enabled, overDailyLimit, writeAnswer } from "@/lib/ask";

export const dynamic = "force-dynamic";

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

/** Lets the members' app, and no other site, read the answers. */
const APP_ORIGIN = new URL(MEMBER_LOGIN_URL).origin;
function forApp(req: Request, res: Response) {
  res.headers.set("Vary", "Origin");
  if (req.headers.get("origin") === APP_ORIGIN) res.headers.set("Access-Control-Allow-Origin", APP_ORIGIN);
  return res;
}

export function OPTIONS(req: Request) {
  return forApp(req, new Response(null, { status: 204, headers: { "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" } }));
}

export function GET(req: Request) {
  return forApp(req, Response.json({ enabled: enabled(), services: services() }));
}

export async function POST(req: Request) {
  return forApp(req, await answer(req));
}

async function answer(req: Request) {
  if (!enabled()) return Response.json({ error: "The assistant is not available right now." }, { status: 503 });

  const body = await req.json().catch(() => ({}));
  const messages = cleanTurns(body.messages);
  const inApp = req.headers.get("origin") === APP_ORIGIN;
  // The menu costs nothing, so it does not count as a question.
  const ours = body.services === true && messages.length ? await menuReply(messages[messages.length - 1].content, body.language, body.site, inApp) : null;
  if (ours) return Response.json(ours, { headers: { "Cache-Control": "no-store" } });

  const ip = (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (limited(ip)) return Response.json({ error: "You've asked a lot of questions in a short time. Please try again in a few minutes." }, { status: 429 });

  if (!messages.length) return Response.json({ error: "Please type a question." }, { status: 400 });

  if (overDailyLimit()) return Response.json({ error: "Many people have asked questions today. Please try again tomorrow, or watch the video discourses." }, { status: 429 });

  const written = body.services === true ? withCheckedLinks(await writeAnswer(messages, body.language, { bookings: true, services: inApp ? "app" : "site" }), body.language) : await writeAnswer(messages, body.language);
  return new Response(written, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
