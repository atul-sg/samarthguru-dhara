import { NextResponse } from "next/server";
import { clean, isEmail } from "@/lib/forms";
import { crm } from "@/lib/guides";

/**
 * Books a one-hour Zoom consultation. The member is found again on the CRM from the same
 * mobile or diary number, so the browser never holds a member id. Seekers who are not yet in
 * the member list send their name, email and phone instead.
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
  const r = await crm("/api/v1/spiritual-guide-bookings", { method: "POST", body });
  if (!r.ok)
    return NextResponse.json(
      { success: false, error: (r.json.error as string) || "The booking could not be completed. Please try again." },
      { status: r.status === 409 ? 409 : 502 },
    );
  return NextResponse.json({ success: true, ...r.json });
}
