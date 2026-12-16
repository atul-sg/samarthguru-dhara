/**
 * Where "Register" goes for a scheduled program.
 *
 * The calendar's booking page only takes online programs: the API gives a booking link for
 * online schedules and none for residential ones (opening /booking for a residential schedule
 * shows "This program schedule was not found"). Residential programs are registered by
 * message to the ashram team, so their button opens WhatsApp with the details filled in.
 */
import type { Program } from "@/lib/cal";
import { dateRange } from "@/lib/format";
import { waLink } from "@/lib/site";

export type RegisterLink = { href: string; label: string; online: boolean };

export function registerLink(p: Pick<Program, "title" | "start_date" | "end_date" | "venue" | "mode" | "booking_url">): RegisterLink {
  if (p.booking_url) return { href: p.booking_url, label: "Register", online: true };
  const where = p.mode === "Online" ? "online" : `at ${p.venue}`;
  return {
    href: waLink(`Namaste, I would like to register for ${p.title} (${dateRange(p.start_date, p.end_date)}) ${where}.`),
    label: "Register on WhatsApp",
    online: false,
  };
}
