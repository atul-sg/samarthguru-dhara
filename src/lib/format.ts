/** Small formatting helpers shared by server and client components. */

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function slugify(s: string): string {
  return String(s || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** "chaitanya-yoga-rs-419" → "RS-419" */
export function codeFromSlug(slug: string): string {
  const m = String(slug || "").match(/([a-z]{2,4})-?(\d+)$/i);
  return m ? `${m[1]}-${m[2]}`.toUpperCase() : String(slug || "").toUpperCase();
}

export const recordSlug = (title: string, code: string) =>
  [slugify(title), slugify(code)].filter(Boolean).join("-") || "item";

/** Parse a YYYY-MM-DD string as a local calendar day (no time-zone drift). */
export function parseDay(iso: string): Date | null {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function isoDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function shiftDays(d: Date, days: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

/** Today in India, where the programmes run, as YYYY-MM-DD. */
export function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export function fmtDate(iso: string): string {
  const d = parseDay(iso);
  if (!d) return "";
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "17 - 19 Dec 2026", "28 Dec 2026 - 2 Jan 2027", "17 Dec 2026" */
export function dateRange(start: string, end?: string): string {
  const a = parseDay(start);
  const b = parseDay(end || "");
  if (!a) return "";
  if (!b || isoDay(a) === isoDay(b)) return fmtDate(start);
  if (a.getFullYear() !== b.getFullYear()) return `${fmtDate(start)} - ${fmtDate(end!)}`;
  if (a.getMonth() !== b.getMonth())
    return `${a.getDate()} ${MONTHS[a.getMonth()]} - ${b.getDate()} ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
  return `${a.getDate()} - ${b.getDate()} ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
}

export function daysBetween(start: string, end: string): number {
  const a = parseDay(start);
  const b = parseDay(end || start);
  if (!a || !b) return 1;
  return Math.round((b.getTime() - a.getTime()) / 86400000) + 1;
}

export const rupees = (n: number | null | undefined) =>
  !n ? "Free" : "₹" + Number(n).toLocaleString("en-IN");

/* Every price on the site reads the same way: the amount as the calendar gives it, "Free" for an
   online programme with no real amount, and "Contribution on request" for an ashram or centre
   programme with no amount. */
export const FEE_ON_REQUEST = "Contribution on request";
export const FEE_MEMBERS = "Membership (for members)";

export const FEE_HINT =
  "The contribution for this programme is shared when you register or ask us — it may be covered by your membership.";

export function feeHasAmount(value: unknown): boolean {
  const text = String(value ?? "").trim();
  if (/^members?hips?$/i.test(text.replace(/[.\-–—\s]/g, ""))) return false;
  return /[1-9]/.test(text.replace(/[^0-9]/g, ""));
}

/** Magical Living is for members: with no real amount it reads "Membership (for members)", never Free. */
export function feeIsMembers(value: unknown, title = ""): boolean {
  const text = String(value ?? "").trim();
  if (/for members/i.test(text)) return true;
  return !feeHasAmount(text) && /magical\s+living/i.test(title);
}

export function feeLabel(value: unknown, mode: string, title = ""): string {
  const text = String(value ?? "").trim();
  if (feeIsMembers(text, title)) return FEE_MEMBERS;
  if (/^free$/i.test(text)) return "Free";
  // Some schedules have the bare number ("6000"); show it like the others.
  if (/^[1-9]\d*$/.test(text)) return `Rs ${Number(text).toLocaleString("en-IN")}/-`;
  if (feeHasAmount(text)) return text;
  return mode === "Online" ? "Free" : FEE_ON_REQUEST;
}

/** "3-days", "3- days" and "6 - days", as the calendar's texts have them, written "3 days" and "6 days" (owner, 2026-12-28). */
export const plainDays = (text: string) => text.replace(/(\d)(?:\s|&nbsp;)*[-–—‑](?:\s|&nbsp;)*days\b/gi, "$1 days");
