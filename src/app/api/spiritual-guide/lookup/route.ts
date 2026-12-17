import { NextResponse } from "next/server";
import { clean } from "@/lib/forms";
import { crm } from "@/lib/guides";

/**
 * Finds a member by mobile number or diary number. The CRM answers with masked contact details
 * (e.g. 98•••••210) and whether this would be a first consultation or a follow-up.
 */
/** At most LIMIT lookups per address in WINDOW, so the member list can't be walked through number by number. */
const LIMIT = 10;
const WINDOW = 10 * 60_000;
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const times = (recent.get(ip) || []).filter((t) => t > now - WINDOW);
  if (recent.size > 5000) recent.clear();
  recent.set(ip, [...times, now]);
  return times.length >= LIMIT;
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "?";
  if (tooMany(ip))
    return NextResponse.json({ success: false, error: "Too many tries. Please wait a few minutes, or message us on WhatsApp." }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const query = clean(b.query, 40);
  if (query.replace(/[^0-9A-Za-z]/g, "").length < 3)
    return NextResponse.json({ success: false, error: "Enter your mobile number or diary number." }, { status: 400 });
  const r = await crm("/api/v1/spiritual-guide/member-lookup", { method: "POST", body: { query } });
  if (!r.ok) return NextResponse.json({ success: false, error: (r.json.error as string) || "We couldn't look that up. Please try again." }, { status: r.status === 404 ? 404 : 502 });
  return NextResponse.json({ success: true, ...r.json });
}
