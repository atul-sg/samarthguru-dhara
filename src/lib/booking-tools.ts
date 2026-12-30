/**
 * What Ask Samarthguru can look up to help someone book (on WhatsApp): the coming dates of the programs with their
 * booking links, and the rooms of a residential program. Both are read live from the calendar. Booking and paying
 * happen on the calendar's own page behind the link: nothing is booked, held or charged from here.
 */
import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import { CAL_BASE, getProgramInfo, getRooms, getUpcoming, type Program } from "@/lib/cal";
import { dateRange, daysBetween, feeHasAmount, rupees, todayIso } from "@/lib/format";
import { programKey, sameProgram } from "@/lib/program-guide";
import { SITE_URL } from "@/lib/seo";
import { CONTACT } from "@/lib/site";

const RECEPTION = CONTACT.tel2;
const PROGRAMS_PAGE = `${SITE_URL}/upcoming-program/`;

export const bookingInstructions = () => `Today is ${todayIso()} in India. You also help people find a program, choose a room, and book and pay.
- For dates, fees, rooms, availability, booking or a payment link, use find_programs and program_rooms. Do not search the discourses for this, and never state a date, price or room that the tools did not give in this conversation. Rooms fill up: look them up again whenever someone asks, and do not say how many beds are left.
- If it is not clear which program they mean, list a few or ask one short question. People new to the path begin with Siddharth Dhyan Yoga.
- List at most five programs or dates, each with its name, dates, place and contribution. Give all the rooms that can be booked, one per line, with the price for the whole program.
- The payment link is the booking link of the exact program and date they chose. Copy it from the tool, unchanged, on its own line, not as a Markdown link. There they fill in their details, choose the room if it is residential, and pay online. Give it when they want to book or pay, or have settled on one date; do not attach links to a long list.
- You cannot book, hold a bed, take a payment, give a discount of your own, or see anyone's booking or payment. Never say that something is booked or paid. For an existing booking, a payment that failed, a refund or a cancellation, give the reception's number, ${RECEPTION}.
- Never ask for card, bank or UPI details, an OTP, or a password.
- Programs without a booking link are booked by phone with their venue, or with the reception.
- Someone who does a program again pays 30% less; so does everyone in a Special program (Spl or Special in its name), but it is never 30% twice. The booking page takes it off. The prices of program_rooms already have the Special discount.
- Say which programs must be done before, when the tool names them. The booking page checks this.`;

export const BOOKING_TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: "find_programs",
    description:
      "The coming programs from the live calendar: code, dates, place, times, contribution and booking link. With a program name it gives the coming dates of that program; without one, the next date of each program.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      required: ["program", "place", "from", "to"],
      properties: {
        program: { type: "string", description: "The program's name in English letters, e.g. Siddharth Dhyan Yoga. Empty for all programs." },
        place: { type: "string", enum: ["any", "online", "murthal", "other_ashrams"], description: "murthal is the head ashram, near Delhi" },
        from: { type: "string", description: "Starting on or after this date, YYYY-MM-DD. Empty for today." },
        to: { type: "string", description: "Starting on or before this date, YYYY-MM-DD. Empty for no limit." },
      },
    },
  },
  {
    name: "program_rooms",
    description: "The room types of one residential program at Murthal, with the price for the whole program and whether they can still be booked.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      required: ["code"],
      properties: { code: { type: "string", description: "The code from find_programs, e.g. RS-399. The number is also the scheduleid in a residential-booking link." } },
    },
  },
];

const MAX_DATES = 10;
const MAX_PROGRAMS = 30;
const isDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

/** The words of a program's name, with the calendar's short forms written out and without what only marks a kind of date. */
const words = (name: string) =>
  name
    .toLowerCase()
    .replace(/\([^)]*\)|-e\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .map((w) => ({ sid: "siddharth", sdy: "siddharth dhyan yoga", rt: "right" })[w] ?? w)
    .join(" ")
    .split(" ")
    .filter((w) => w && !["spl", "special", "program", "programme", "course", "online", "the"].includes(w));

/** Every word asked for is in the name ("dhyan yoga" finds Siddharth Dhyan Yoga), or it is another name of the program. */
function named(p: Program, asked: string) {
  const wanted = words(asked);
  const has = words(p.title);
  return (wanted.length > 0 && wanted.every((w) => has.includes(w))) || sameProgram(p.title, asked);
}

/** The calendar takes 30% off a Special program for everyone. */
const isSpecial = (p: Program) => /^\s*(spl|special)\b/i.test(p.title);
const atMurthal = (p: Program) => p.mode === "Residential" && /murthal/i.test(`${p.venue} ${p.venue_address}`);

function line(p: Program): string {
  const days = daysBetween(p.start_date, p.end_date);
  const times = p.parts.map((part) => part.sessions.filter((s) => /\d/.test(s.time)).map((s) => s.time).join(" and ")).filter(Boolean);
  return [
    `${p.code}: ${p.title}`,
    `${dateRange(p.start_date, p.end_date)} (${days} ${days === 1 ? "day" : "days"})`,
    p.mode === "Online" ? "online, live" : `residential, ${p.venue}`,
    times.length ? `daily ${[...new Set(times)].join(", then ")} India time` : "",
    atMurthal(p) ? "contribution depends on the room, see program_rooms" : `contribution: ${p.fee_text}${p.mode === "Online" && isSpecial(p) && feeHasAmount(p.fee_text) ? ", less 30% for everyone" : ""}`,
    p.booking_url ? `booking link: ${p.booking_url}` : `no booking link${p.venue_phone ? `, phone of the venue ${p.venue_phone}` : ""}`,
  ]
    .filter(Boolean)
    .join(" | ");
}

/** The programs that can still be joined from the start. Throws when the calendar can't be read. */
async function coming(): Promise<Program[]> {
  const { ok, programs, today } = await getUpcoming(365);
  if (!ok) throw new Error("The calendar can't be read.");
  return programs.filter((p) => p.start_date >= today);
}

async function findPrograms(input: Record<string, string>): Promise<string> {
  const { program = "", place = "any", from = "", to = "" } = input;
  const inPlace = (await coming()).filter(
    (p) =>
      (place === "any" || (place === "online" ? p.mode === "Online" : p.mode === "Residential" && atMurthal(p) === (place === "murthal"))) &&
      (!isDay(from) || p.start_date >= from) &&
      (!isDay(to) || p.start_date <= to),
  );
  if (program.trim()) {
    const found = inPlace.filter((p) => named(p, program));
    if (!found.length) {
      const names = [...new Map(inPlace.map((p) => [programKey(p.title), p.title])).values()].slice(0, 80);
      return `No coming date matches "${program.slice(0, 80)}" with this place and period. Programs that do have dates there: ${names.join("; ") || "none"}.`;
    }
    const ids = [...new Set(found.map((p) => p.program_id))].slice(0, 3);
    const infos = await Promise.all(ids.map(getProgramInfo));
    const before = infos.flatMap((info) => {
      const needed = (info?.requiredPrograms ?? []).map((r) => (typeof r === "string" ? r : r.name)).filter(Boolean);
      return info && needed.length ? [`To be done before ${info.name}: ${needed.join(", ")}.`] : [];
    });
    const more = found.length - MAX_DATES;
    return [...found.slice(0, MAX_DATES).map(line), ...(more > 0 ? [`Later dates not shown: ${more}.`] : []), ...before].join("\n");
  }
  const next = new Map<string, Program>();
  for (const p of inPlace) if (!next.has(`${p.mode} ${programKey(p.title)}`)) next.set(`${p.mode} ${programKey(p.title)}`, p);
  if (!next.size) return "No programs with this place and period.";
  const more = next.size - MAX_PROGRAMS;
  return [...[...next.values()].slice(0, MAX_PROGRAMS).map(line), ...(more > 0 ? [`${more} more programs are not shown; all are on ${PROGRAMS_PAGE}`] : [])].join("\n");
}

async function programRooms(input: Record<string, string>): Promise<string> {
  const id = /^(?:RS-?)?(\d{1,7})$/i.exec((input.code ?? "").trim())?.[1];
  const program = id ? (await coming()).find((p) => p.code === `RS-${id}`) : undefined;
  if (!program) return "No coming residential program has this code. Look the program up with find_programs.";
  if (!program.booking_url) return `${line(program)}\nIts rooms can't be booked online; the venue gives them by phone.`;
  const rooms = await getRooms(program.booking_url, 60);
  if (!rooms.length) return `${line(program)}\nThe rooms can't be read right now, or are not offered online for this program. The booking link shows them if they are; otherwise the reception helps: ${RECEPTION}.`;
  const free = rooms.filter((r) => r.available);
  const full = rooms.filter((r) => !r.available).map((r) => r.type);
  return [
    line(program),
    free.length ? "Rooms that can be booked, price per person (per bed) for the whole program:" : `Every room is full. The reception may help: ${RECEPTION}.`,
    ...free.map((r) => `- ${r.type}: ${r.special ? `${rupees(Math.round(r.total * 0.7))} (${rupees(r.total)} less 30%, Special program)` : `${rupees(r.total)} (${rupees(r.perDay)} a day)`}`),
    full.length ? `Full: ${full.join(", ")}.` : "",
    "The booking page shows the exact amount, and may offer to pay only a booking amount now and the rest later.",
  ]
    .filter(Boolean)
    .join("\n");
}

/** The answer of one of BOOKING_TOOLS; undefined for another tool. */
export async function runBookingTool(name: string, input: unknown): Promise<string | undefined> {
  const values = (input ?? {}) as Record<string, string>;
  if (name === "find_programs") return findPrograms(values);
  if (name === "program_rooms") return programRooms(values);
  return undefined;
}

const CAL_LINK = new RegExp(`${CAL_BASE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\w/?=&;%-]*`, "g");

/**
 * People pay behind these links, so each one is checked against the calendar and written again from it, in Hindi for a
 * Hindi answer. One that belongs to no coming program becomes a link to the list of programs.
 */
export async function checkBookingLinks(text: string, hindi: boolean): Promise<string> {
  if (!text.match(CAL_LINK)) return text;
  const programs = await coming().catch(() => []);
  return text.replace(CAL_LINK, (link) => {
    const id = /[?&;]scheduleid=(\d+)(?!\d)/i.exec(link)?.[1];
    const code = `${/\/residential-booking/.test(link) ? "RS" : "ON"}-${id}`;
    const url = programs.find((p) => p.code === code)?.booking_url;
    if (!url) console.warn("whatsapp: a booking link that fits no coming program was replaced");
    return url ? `${url}${hindi ? "&lang=hi" : ""}` : PROGRAMS_PAGE;
  });
}
