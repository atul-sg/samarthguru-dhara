/**
 * Which scheduled programs show a "Book" button (owner, 2026-12-22): online ones and residential ones at
 * Murthal, the ones the calendar takes bookings for. Both open the calendar's own booking page; a program
 * without a booking_url (see cal.ts) has no button.
 */
import type { Program } from "@/lib/cal";

/** The program fields the booking popup needs (kept small, since they are sent to the browser). */
export type Bookable = Pick<Program, "title" | "start_date" | "end_date" | "venue" | "mode" | "booking_url">;

export const toBookable = (p: Bookable): Bookable => ({
  title: p.title,
  start_date: p.start_date,
  end_date: p.end_date,
  venue: p.venue,
  mode: p.mode,
  booking_url: p.booking_url,
});
