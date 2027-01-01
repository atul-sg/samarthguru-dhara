/**
 * Tells Facebook about enquiries and bookings, for the ads' "Lead" and "Purchase" counts. The pixel is loaded by Tag
 * Manager, only on the main site (src/components/Analytics.tsx); elsewhere, or when a visitor blocks it, nothing happens.
 * Tag Manager's own Lead and Purchase tags wait for thank-you pages of the old site, which are gone, so nothing counts twice.
 * Only the amount goes along: no name, program or subject.
 */
type Pixel = (action: "track", event: string, data?: Record<string, unknown>, options?: { eventID: string }) => void;

function send(event: "Lead" | "Purchase", id: string, data?: Record<string, unknown>) {
  const fbq = (window as { fbq?: Pixel }).fbq;
  if (!fbq) return;
  try {
    // The calendar can report the same booking again, e.g. when its page is reloaded.
    const key = `counted:${event}:${id}`;
    if (id && localStorage.getItem(key)) return;
    if (id) localStorage.setItem(key, "1");
  } catch {
    // storage is off: Facebook still merges events with the same id
  }
  if (id) fbq("track", event, data || {}, { eventID: `${event}-${id}` });
  else fbq("track", event, data || {});
}

/** An enquiry was sent, or a program booked without payment. */
export const trackLead = (reference = "") => send("Lead", reference);

/** A payment went through. */
export function trackPurchase(p: { paymentId: string; amount: number; currency: string }) {
  if (p.paymentId && p.amount > 0 && /^[A-Z]{3}$/.test(p.currency)) send("Purchase", p.paymentId, { value: p.amount, currency: p.currency });
}

/**
 * The calendar's booking page (in the popup) says { type: "sg-booking-confirmed", reference, paymentId, amount, currency }
 * once a booking is confirmed; without a payment the last three are missing.
 */
export function trackBooking(data: unknown) {
  const d = data as Record<string, unknown> | null;
  if (!d || d.type !== "sg-booking-confirmed") return;
  const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 80) : "");
  if (text(d.paymentId)) trackPurchase({ paymentId: text(d.paymentId), amount: Number(d.amount), currency: text(d.currency) });
  else if (text(d.reference)) trackLead(text(d.reference));
}
