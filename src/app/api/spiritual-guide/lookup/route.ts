import { NextResponse } from "next/server";
import { clean } from "@/lib/forms";
import { crm } from "@/lib/guides";

/**
 * Finds a member by mobile number or diary number. The CRM answers with masked contact details
 * (e.g. 98•••••210) and whether this would be a first consultation or a follow-up.
 */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const query = clean(b.query, 40);
  if (query.replace(/[^0-9A-Za-z]/g, "").length < 3)
    return NextResponse.json({ success: false, error: "Enter your mobile number or diary number." }, { status: 400 });
  const r = await crm("/api/v1/spiritual-guide/member-lookup", { method: "POST", body: { query } });
  if (!r.ok) return NextResponse.json({ success: false, error: (r.json.error as string) || "We couldn't look that up. Please try again." }, { status: r.status === 404 ? 404 : 502 });
  return NextResponse.json({ success: true, ...r.json });
}
