import { NextResponse } from "next/server";
import { callBackend, clean, isEmail } from "@/lib/forms";

import { SUBJECTS } from "@/lib/content";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const data = {
    name: clean(b.name, 120),
    email: clean(b.email, 200),
    phone: clean(b.phone, 40),
    subject: SUBJECTS.includes(clean(b.subject)) ? clean(b.subject) : "Other",
    message: clean(b.message, 4000),
  };
  if (!data.name || !isEmail(data.email) || !data.message)
    return NextResponse.json({ success: false, error: "Please fill in your name, a valid email and your message." }, { status: 400 });
  try {
    const r = await callBackend("send_enquiry", data);
    return NextResponse.json({ success: true, message: r.message || "Thank you — we have your message and will reply soon." });
  } catch (e) {
    return NextResponse.json({ success: false, error: (e as Error).message }, { status: 502 });
  }
}
