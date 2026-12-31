/**
 * Samarthguru Dhara's own public calendar API (read only, no key needed).
 * Every page that shows dates reads through here, so the site always shows live schedules.
 */
import "server-only";
import { noteLive } from "@/i18n/live";
import { withGuide } from "./program-guide";
import { cleanHtml, plainText } from "./sanitize";
import { feeLabel, isoDay, parseDay, plainDays, shiftDays, todayIso, recordSlug } from "./format";

export const CAL_BASE = (process.env.CAL_API_BASE || "https://cal.samarthgurudhara.org").replace(/\/$/, "");
/** The Dhyan Kendra (centres) list comes from the CRM, not the calendar. */
export const KENDRA_BASE = (process.env.KENDRA_API_BASE || "https://crm.samarthgurudhara.org").replace(/\/$/, "");
const REVALIDATE = Number(process.env.CAL_REVALIDATE_SECONDS || 900);

export type Session = { time: string; acharya: string };
export type Part = { label: string; start_date: string; end_date: string; sessions: Session[] };

export type Program = {
  code: string; // RS-419 (residential) or ON-2021 (online)
  slug: string;
  title: string;
  mode: "Residential" | "Online";
  program_id: number;
  schedule_id: number;
  start_date: string;
  end_date: string;
  venue: string;
  venue_address: string;
  venue_phone: string;
  lead_acharya: string;
  acharyas: string[];
  fee_text: string;
  eligibility: string;
  parts: Part[];
  booking_url: string;
  /** Small photo of each acharya by name (full address); acharyas without a photo are left out. */
  acharya_photos: Record<string, string>;
};

export type ProgramInfo = {
  id: number;
  name: string;
  category?: { id: number; name: string } | null;
  shortDescription?: string;
  requiredPrograms?: ({ id?: number; name?: string } | string)[];
  essentialPragya?: { level?: string; program?: { id?: number; name?: string } } | null;
  contribution?: { free?: boolean; inr?: number | null; usd?: number | null } | null;
  online?: boolean;
  description?: { html?: string; text?: string } | null;
};

export type Kendra = {
  id: number;
  name: string;
  city: string;
  /** `text`: the lines as the site shows them, without repeats. */
  address: { line1: string; line2: string; line3: string; zipcode: string; full?: string; text?: string };
  state: { code: string | null; name: string };
  country: { id: number | null; name: string };
  phones: string[];
  email: string;
  coordinator?: { name?: string; phone?: string; email?: string };
};

async function calApi<T>(path: string, params: Record<string, string | number> = {}, base = CAL_BASE): Promise<T> {
  const url = new URL(base + path);
  for (const [k, v] of Object.entries(params)) if (String(v).trim()) url.searchParams.set(k, String(v));
  const res = await fetch(url, { headers: { Accept: "application/json" }, next: { revalidate: REVALIDATE } });
  if (!res.ok) throw new Error(`The live calendar answered ${res.status}.`);
  return res.json() as Promise<T>;
}

/* ---- raw shapes from the API ---- */
type RawResidential = {
  scheduleId: number;
  programId: number;
  programName: string;
  startDate: string;
  endDate: string;
  leadAcharya?: string;
  otherAcharyas?: string[];
  contributionAmount?: string;
  eligibility?: string;
  venue?: { name?: string; address?: string; phone?: string };
  links?: { program?: string; booking?: string };
  acharyaPhotos?: Record<string, string | null>;
};
type RawPart = {
  startDate: string;
  endDate: string;
  morning?: { time?: string; acharya?: string };
  evening?: { time?: string; acharya?: string };
};
type RawOnline = {
  scheduleId: number;
  programId: number;
  programName: string;
  eligibility?: string;
  contributionAmount?: string;
  first?: RawPart;
  second?: RawPart | null;
  links?: { program?: string; booking?: string };
  acharyaPhotos?: Record<string, string | null>;
};

const isMurthal = (venue: { name?: string; address?: string } | undefined) => /murthal/i.test(`${venue?.name || ""} ${venue?.address || ""}`);

/**
 * The calendar's room booking page for a residential schedule. It takes bookings only for Murthal, and the API
 * gives no link for it. Residential programs that have already begun can't be booked.
 */
const residentialBookingUrl = (r: RawResidential, start: string) =>
  isMurthal(r.venue) && start >= todayIso() ? `${CAL_BASE}/residential-booking?scheduleid=${r.scheduleId}` : "";

/**
 * The acharyas' photos, shown through this site's /api/acharya-photo/<id> (which reads the calendar's keyed
 * /api/v1/acharyas/<id>/photo; owner, 2026-12-19). The calendar's schedules give each photo as
 * /api/acharya-photo/<acharya id>?v=<version>, or null when there is none. The addresses are given even without
 * the key: the site is built without it, and pages made at build time would otherwise show no photos after each
 * deploy until they refresh. Where the key is missing for good, the photo answers 404 and the page shows the icon.
 */
const photosFrom = (photos: Record<string, string | null> | undefined): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const [name, path] of Object.entries(photos || {})) {
    const m = typeof path === "string" ? /\/acharya-photo\/(\d+)(?:\?v=([\w.-]+))?/.exec(path) : null;
    if (m) out[name] = `/api/acharya-photo/${m[1]}/${m[2] ? `?v=${m[2]}` : ""}`;
  }
  return out;
};

/** The calendar's read key (CAL_API_AUTH_ID, CAL_API_TOKEN), for its keyed API. */
export const calKey = () => {
  const authId = (process.env.CAL_API_AUTH_ID || "").trim();
  const token = (process.env.CAL_API_TOKEN || "").trim();
  return authId && token ? { authId, token } : null;
};

function fromResidential(r: RawResidential): Program {
  const code = `RS-${r.scheduleId}`;
  const lead = r.leadAcharya || "";
  const start = String(r.startDate || "").slice(0, 10);
  const end = String(r.endDate || "").slice(0, 10);
  return {
    code,
    slug: recordSlug(r.programName, code),
    title: r.programName || "",
    mode: "Residential",
    program_id: r.programId,
    schedule_id: r.scheduleId,
    start_date: start,
    end_date: end,
    venue: r.venue?.name || "Venue to be announced",
    venue_address: r.venue?.address || "",
    venue_phone: r.venue?.phone || "",
    lead_acharya: lead,
    // The calendar often repeats the lead among the others.
    acharyas: Array.from(new Set([lead, ...(r.otherAcharyas || [])].filter(Boolean))),
    fee_text: feeLabel(r.contributionAmount, "Residential", r.programName),
    eligibility: r.eligibility || "",
    parts: [],
    booking_url: residentialBookingUrl(r, start),
    acharya_photos: photosFrom(r.acharyaPhotos),
  };
}

function partFrom(p: RawPart, label: string): Part {
  const sessions = [p.morning, p.evening]
    .filter((s): s is { time?: string; acharya?: string } => !!s && !!(s.time || s.acharya))
    .map((s) => ({ time: s.time || "", acharya: s.acharya && s.acharya !== "-" ? s.acharya : "" }));
  return { label, start_date: String(p.startDate || "").slice(0, 10), end_date: String(p.endDate || "").slice(0, 10), sessions };
}

function fromOnline(r: RawOnline): Program {
  const code = `ON-${r.scheduleId}`;
  const first = r.first || ({} as RawPart);
  const last = r.second?.endDate ? r.second : first;
  const parts = [first.startDate ? partFrom(first, "Part 1") : null, r.second?.startDate ? partFrom(r.second, "Part 2") : null].filter(
    (x): x is Part => !!x,
  );
  const acharyas = Array.from(new Set(parts.flatMap((p) => p.sessions.map((s) => s.acharya)).filter(Boolean)));
  return {
    code,
    slug: recordSlug(r.programName, code),
    title: r.programName || "",
    mode: "Online",
    program_id: r.programId,
    schedule_id: r.scheduleId,
    start_date: String(first.startDate || "").slice(0, 10),
    end_date: String(last?.endDate || first.endDate || "").slice(0, 10),
    venue: "Live online sessions",
    venue_address: "",
    venue_phone: "",
    lead_acharya: acharyas[0] || "",
    acharyas,
    fee_text: feeLabel(r.contributionAmount, "Online", r.programName),
    eligibility: r.eligibility || "",
    parts,
    booking_url: r.links?.booking ? CAL_BASE + r.links.booking : "",
    acharya_photos: photosFrom(r.acharyaPhotos),
  };
}

const byStart = (a: Program, b: Program) => a.start_date.localeCompare(b.start_date) || a.title.localeCompare(b.title);

/**
 * Every schedule that overlaps [from, to]. Programmes that started earlier and are still running
 * are included so "already running" and the calendar can show them.
 */
export async function getSchedules(fromIso: string, toIso: string): Promise<Program[]> {
  const [res, onl] = await Promise.all([
    calApi<{ schedules?: RawResidential[] }>("/api/v1/schedules/residential", { from: fromIso, to: toIso }),
    calApi<{ schedules?: RawOnline[] }>("/api/v1/schedules/online", { from: fromIso, to: toIso }),
  ]);
  const rows = (res.schedules || []).map(fromResidential).concat((onl.schedules || []).map(fromOnline));
  noteLive("text", rows.flatMap((p) => [p.title, p.venue, p.venue_address, p.eligibility, p.fee_text]));
  noteLive("name", rows.flatMap((p) => p.acharyas));
  const seen = new Set<string>();
  return rows
    .filter((p) => p.start_date && p.title && !seen.has(p.code) && seen.add(p.code))
    .sort(byStart);
}

/** Programmes running today or starting in the next `days` days; never throws. */
export async function getUpcoming(days = 365): Promise<{ ok: boolean; programs: Program[]; today: string }> {
  const today = todayIso();
  const t = parseDay(today)!;
  try {
    // Look back too, so long programmes that started earlier and are still running are included.
    const rows = await getSchedules(isoDay(shiftDays(t, -200)), isoDay(shiftDays(t, days)));
    return { ok: true, programs: rows.filter((p) => (p.end_date || p.start_date) >= today), today };
  } catch (err) {
    console.error("[cal] schedules", err);
    return { ok: false, programs: [], today };
  }
}

const atMurthal = (p: Program) => p.mode === "Residential" && isMurthal({ name: p.venue, address: p.venue_address });

/** The next programme to announce in the top bar: only ones at Murthal or online (owner, 2026-12-22), Murthal first. */
export async function getAnnouncement(): Promise<{ program: Program; soon: boolean } | null> {
  const { programs, today } = await getUpcoming(120);
  const fresh = programs.filter((p) => p.start_date >= today && (p.mode === "Online" || atMurthal(p)));
  if (!fresh.length) return null;
  const weekEnd = isoDay(shiftDays(parseDay(today)!, 7));
  const soon = fresh.filter((p) => p.start_date <= weekEnd);
  const pool = soon.length ? soon : fresh;
  return { program: pool.find(atMurthal) || pool[0], soon: soon.length > 0 };
}

/** The program with the days in its texts written plainly. */
const withPlainDays = (p: ProgramInfo): ProgramInfo => ({
  ...p,
  shortDescription: p.shortDescription && plainDays(p.shortDescription),
  description: p.description && {
    html: p.description.html && plainDays(p.description.html),
    text: p.description.text && plainDays(p.description.text),
  },
});

/** The texts of a description between its tags, as the Hindi pages look them up. */
const noteProgram = (p: ProgramInfo) => {
  const html = cleanHtml(p.description?.html || "");
  noteLive("text", [p.name, p.category?.name, p.shortDescription, ...html.split(/<[^>]*>/).map(plainText)]);
  return p;
};

export async function getProgramInfo(programId: number): Promise<ProgramInfo | null> {
  try {
    const res = await calApi<ProgramInfo | { program?: ProgramInfo }>(`/api/v1/programs/${programId}`, { include: "description" });
    return noteProgram(withGuide(withPlainDays("program" in res && res.program ? res.program : (res as ProgramInfo))));
  } catch {
    return null;
  }
}

export async function getProgramCatalogue(): Promise<ProgramInfo[]> {
  try {
    const res = await calApi<{ programs?: ProgramInfo[] }>("/api/v1/programs", { include: "description", limit: 500 });
    return (res.programs || []).map((p) => noteProgram(withPlainDays(p)));
  } catch (err) {
    console.error("[cal] programs", err);
    return [];
  }
}

export type Room = { type: string; perDay: number; total: number; available: boolean; special: boolean };

/**
 * The rooms of a residential schedule with their charges for the whole program, cheapest first. The calendar's API
 * has no room prices, so they are read from the data inside its booking page; [] when they can't be read.
 * `special`: a Special program, where the booking page takes 30% off `total` for everyone.
 * `maxAge`: how many seconds old the answer may be.
 */
export async function getRooms(bookingUrl: string, maxAge = REVALIDATE): Promise<Room[]> {
  try {
    const res = await fetch(bookingUrl, { next: { revalidate: maxAge }, signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`The booking page answered ${res.status}.`);
    const page = (await res.text()).replaceAll('\\"', '"');
    const list = /"roomTypes":(\[.*?\])/.exec(page)?.[1];
    if (!list) throw new Error("The booking page lists no rooms.");
    const special = /"roomTypes":\[.*?\],"special":true/.test(page);
    const rooms = (JSON.parse(list) as { type?: string; pricePerBedPerDay?: number; total?: number; available?: boolean }[])
      .map((r) => ({ type: String(r.type || "").trim(), perDay: Number(r.pricePerBedPerDay), total: Number(r.total), available: r.available === true, special }))
      .filter((r) => r.type && r.perDay > 0 && r.total > 0)
      .sort((a, b) => a.total - b.total);
    noteLive("text", rooms.map((r) => r.type));
    return rooms;
  } catch (err) {
    console.error("[cal] rooms", err);
    return [];
  }
}

/** One scheduled programme by its code (RS-419 / ON-2021), with its other dates and description. */
export async function getProgramByCode(code: string) {
  const { programs, today } = await getUpcoming(365);
  const program = programs.find((p) => p.code === code);
  if (!program) return null;
  const info = await getProgramInfo(program.program_id);
  const otherDates = programs.filter((p) => p.program_id === program.program_id && p.code !== code && p.start_date >= today);
  return { program, info, otherDates };
}

const addressText = (a: Kendra["address"] | undefined) =>
  [a?.line1, a?.line2, a?.line3, a?.zipcode]
    .map((s) => (s || "").trim())
    .filter((s, i, all) => s && s.toUpperCase() !== "ONLINE" && all.indexOf(s) === i)
    .join(", ");

export async function getKendras(): Promise<{ ok: boolean; kendras: Kendra[] }> {
  try {
    const res = await calApi<{ kendras?: Kendra[] }>("/api/v1/dhyan-kendras", { view: "list" }, KENDRA_BASE);
    const kendras = (res.kendras || []).map((k) => ({ ...k, address: { ...k.address, text: addressText(k.address) } }));
    noteLive("name", kendras.flatMap((k) => [k.city, k.state?.name, k.country?.name, k.coordinator?.name]));
    noteLive("text", kendras.flatMap((k) => [k.name, k.address.text]));
    return { ok: true, kendras };
  } catch (err) {
    console.error("[crm] kendras", err);
    return { ok: false, kendras: [] };
  }
}

/** Live headline numbers for the centres, with the published figures as a fallback. */
export async function getKendraStats() {
  const { ok, kendras } = await getKendras();
  if (!ok || !kendras.length) return { total: 74, countries: 2, cities: 65 };
  const countries = new Set(kendras.map((k) => k.country?.id).filter((x) => x != null));
  const cities = new Set(kendras.map((k) => (k.city || "").trim()).filter(Boolean));
  return { total: kendras.length, countries: countries.size, cities: cities.size };
}
