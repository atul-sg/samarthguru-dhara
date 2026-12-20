import { NextResponse } from "next/server";
import { clean, isEmail, formFailure } from "@/lib/forms";
import { sendFormMail } from "@/lib/mail";

/**
 * Registration request for a residential program. The calendar has no online booking for these,
 * so the request goes to the ashram team through the same enquiry channel as the contact form,
 * with the program, dates and venue spelled out.
 */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const name = clean(b.name, 120);
  const email = clean(b.email, 200);
  const phone = clean(b.phone, 40);
  const city = clean(b.city, 120);
  const people = Math.min(20, Math.max(1, parseInt(clean(b.people, 3), 10) || 1));
  const note = clean(b.message, 2000);
  const program = clean(b.program, 200);
  const dates = clean(b.dates, 80);
  const venue = clean(b.venue, 200);
  const code = clean(b.code, 40);

  if (!name || !isEmail(email) || phone.replace(/\D/g, "").length < 7 || !program)
    return NextResponse.json({ success: false, error: "Please fill in your name, a valid email and a phone number." }, { status: 400 });


  try {
    await sendFormMail(
      `Program registration: ${program}${dates ? `, ${dates}` : ""} (${name})`,
      [
        ["Program", `${program}${code ? ` (${code})` : ""}`],
        ["Dates", dates],
        ["Venue", venue],
        ["Name", name],
        ["Email", email],
        ["Phone", phone],
        ["City", city],
        ["People", String(people)],
        ["Note", note],
      ],
      email,
    );
    return NextResponse.json({
      success: true,
      message: `Thank you, ${name.split(" ")[0]}. The ashram team has your registration request for ${program} and will call you on ${phone} to confirm your place.`,
    });
  } catch (e) {
    return formFailure("register mail", e);
  }
}
