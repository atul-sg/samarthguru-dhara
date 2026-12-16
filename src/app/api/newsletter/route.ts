import { NextResponse } from "next/server";
import { callBackend, clean, isEmail } from "@/lib/forms";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = clean(body.email, 200);
  if (!isEmail(email)) return NextResponse.json({ success: false, error: "Please enter a valid email." }, { status: 400 });
  try {
    const r = await callBackend("subscribe_newsletter", { email });
    return NextResponse.json({ success: true, message: r.message || "Thank you for subscribing." });
  } catch (e) {
    return NextResponse.json({ success: false, error: (e as Error).message }, { status: 502 });
  }
}
