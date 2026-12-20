import { NextResponse } from "next/server";
import { clean, isEmail, formFailure } from "@/lib/forms";
import { sendFormMail } from "@/lib/mail";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = clean(body.email, 200);
  if (!isEmail(email)) return NextResponse.json({ success: false, error: "Please enter a valid email." }, { status: 400 });
  try {
    await sendFormMail(`Newsletter sign-up: ${email}`, [["Email", email], ["Request", "Please add this address to the newsletter list."]], email);
    return NextResponse.json({ success: true, message: `You're subscribed. News from Samarthguru Dhara will come to ${email}.` });
  } catch (e) {
    return formFailure("newsletter mail", e);
  }
}
