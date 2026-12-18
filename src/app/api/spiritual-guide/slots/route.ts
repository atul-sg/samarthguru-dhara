import { NextResponse } from "next/server";
import { crm } from "@/lib/guides";

/** The free one-hour slots of one guide on one day (times in India time). */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const guide = parseInt(url.searchParams.get("guide") || "", 10);
  const date = url.searchParams.get("date") || "";
  if (!guide || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    return NextResponse.json({ success: false, error: "Choose an Acharya and a date." }, { status: 400 });
  const r = await crm(`/api/v1/spiritual-guides/${guide}/slots?date=${date}`);
  if (!r.ok) return NextResponse.json({ success: false, error: (r.json.error as string) || "We couldn't load the free times." }, { status: 502 });
  return NextResponse.json({ success: true, ...r.json });
}
