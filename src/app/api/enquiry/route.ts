import { NextResponse } from "next/server";
import { clean, isEmail, formFailure } from "@/lib/forms";
import { sendFormMail } from "@/lib/mail";

import { SUBJECTS } from "@/lib/content";
import { GSRM_TOPICS, gsrmSubject } from "@/lib/gsrm";

const ALLOWED = [...SUBJECTS, ...GSRM_TOPICS.map(gsrmSubject)];

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const data = {
    name: clean(b.name, 120),
    email: clean(b.email, 200),
    phone: clean(b.phone, 40),
    organization: clean(b.organization, 200),
    subject: ALLOWED.includes(clean(b.subject)) ? clean(b.subject) : "Other",
    message: clean(b.message, 4000),
  };
  if (!data.name || !isEmail(data.email) || !data.message)
    return NextResponse.json({ success: false, error: "Please fill in your name, a valid email and your message." }, { status: 400 });
  try {
    await sendFormMail(
      `Website enquiry: ${data.subject} (${data.name})`,
      [
        ["Name", data.name],
        ["Email", data.email],
        ["Phone", data.phone],
        ...(data.organization ? [["Organization", data.organization] as [string, string]] : []),
        ["Subject", data.subject],
        ["Message", data.message],
      ],
      data.email,
    );
    return NextResponse.json({ success: true, message: `We have your message, ${data.name.split(" ")[0]}, and will reply to ${data.email} soon.` });
  } catch (e) {
    return formFailure("enquiry mail", e);
  }
}
