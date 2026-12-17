import { NextResponse } from "next/server";
import { clean, isEmail } from "@/lib/forms";
import { CAL_BASE } from "@/lib/cal";

/**
 * Starts paying for a one-hour Zoom consultation. Nothing is booked here: the choice goes to the
 * calendar (sg-sched), which asks the CRM that it can be booked and what it costs, and answers the
 * address of its payment page. The booking is saved in the CRM only once the payment goes through
 * (owner, 2026-12-17). The member is found again on the CRM from the same mobile or diary number,
 * so the browser never holds a member id. Seekers who are not yet members send their name, email
 * and phone instead.
 */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const body = {
    memberQuery: clean(b.query, 40),
    guideId: parseInt(clean(b.guide, 10), 10) || 0,
    date: clean(b.date, 10),
    startTime: clean(b.time, 5),
    currency: clean(b.currency, 3) === "USD" ? "USD" : "INR",
    topic: clean(b.topic, 2000),
    guest: b.guest
      ? {
          name: clean(b.name, 120),
          email: clean(b.email, 200),
          phone: clean(b.phone, 40),
          city: clean(b.city, 120),
        }
      : undefined,
  };
  if (!body.guideId || !/^\d{4}-\d{2}-\d{2}$/.test(body.date) || !/^\d{2}:\d{2}$/.test(body.startTime))
    return NextResponse.json({ success: false, error: "Choose an Acharya, a date and a time." }, { status: 400 });
  if (body.guest) {
    const g = body.guest;
    if (!g.name || !isEmail(g.email) || g.phone.replace(/\D/g, "").length < 7)
      return NextResponse.json({ success: false, error: "Please fill in your name, a valid email and a phone number." }, { status: 400 });
  } else if (!body.memberQuery) {
    return NextResponse.json({ success: false, error: "Enter your mobile number or diary number first." }, { status: 400 });
  }
  let res: Response;
  try {
    res = await fetch(`${CAL_BASE}/api/spiritual-guide/intents`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    return NextResponse.json({ success: false, error: "The payment page could not be reached. Please try again." }, { status: 502 });
  }
  const json = (await res.json().catch(() => ({}))) as { error?: string; payPath?: string; quote?: Record<string, unknown> };
  if (!res.ok || !json.payPath)
    return NextResponse.json(
      { success: false, error: json.error || "The booking could not be started. Please try again." },
      { status: res.status === 409 ? 409 : res.status === 429 ? 429 : 502 },
    );
  return NextResponse.json({ success: true, payUrl: CAL_BASE + json.payPath, quote: json.quote });
}
