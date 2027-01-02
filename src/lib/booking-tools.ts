/**
 * What Ask Samarthguru can look up to help someone book (on WhatsApp): the coming dates of the programs with their
 * booking links, the rooms of a residential program, the meditation centres and the Spiritual Guides. All are read live from
 * the calendar and the CRM. Booking and paying
 * happen on the calendar's own page behind the link: nothing is booked, held or charged from here.
 */
import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import { CAL_BASE, getKendras, getProgramInfo, getRooms, getUpcoming, type Program } from "@/lib/cal";
import { dateRange, daysBetween, feeHasAmount, rupees, todayIso } from "@/lib/format";
import { FEES, getGuides } from "@/lib/guides";
import { programKey, sameProgram } from "@/lib/program-guide";
import { SITE_URL } from "@/lib/seo";
import { CONTACT } from "@/lib/site";

const RECEPTION = CONTACT.tel2;
const PROGRAMS_PAGE = `${SITE_URL}/upcoming-program/`;

export const bookingInstructions = () => `Today is ${todayIso()} in India. You also help people find a program, choose a room, and book and pay.
- This is only for questions about programs, places and booking. Any question about meditation, the spiritual path or life is answered from the discourses: search them first, give the passage numbers in square brackets, and do not turn the answer into an offer of programs.
- For dates, fees, rooms, availability, booking or a payment link, use find_programs and program_rooms; for a meditation centre (Dhyan Kendra) near someone, find_centres; for a one-to-one hour with a Spiritual Guide, spiritual_guides. Look it up before you answer, also when an earlier answer or the summary mentions it. Do not search the discourses for this, and never state a date, price or room that the tools did not give in this conversation. Rooms fill up: look them up again whenever someone asks, and do not say how many beds are left.
- If it is not clear which program they mean, list a few or ask one short question. People new to the path begin with Siddharth Dhyan Yoga.
- A question about a month or period: give its first and last day as from and to. A month without a year is the next one to come. Unless they name a place, look everywhere, online too.
- When they ask for the dates of a program, list every date the tool gave, in order of date, one short line each: dates, place or online, contribution, and "Special" if it is a Special program. Say how many are not shown if the tool says so. If the tool found the program only by a similar spelling, use its right name.
- When they ask for the programs of a month or period without naming one, list every program the tool gave, leaving none out: one short line each, with its name and all its dates, under Murthal, online and other ashrams. Only when they ask in general what there is, without a month or period, list at most five programs, each with its name, dates, place and contribution. Give all the rooms that can be booked, one per line, with the price for the whole program.
- The payment link is the booking link of the exact program and date they chose. Copy it from the tool, unchanged, on its own line, not as a Markdown link. There they fill in their details, choose the room if it is residential, and pay online. Give it whenever the answer is about one program: of the date they mean, or of its next date at each place, with that date beside it. Never send them to another page to book. Do not attach links to a long list of programs or dates.
- You cannot book, hold a bed, take a payment, give a discount of your own, or see anyone's booking or payment. Never say that something is booked or paid. For an existing booking, a payment that failed, a refund or a cancellation, give the reception's number, ${RECEPTION}.
- Never ask for card, bank or UPI details, an OTP, or a password.
- Programs without a booking link are booked by phone with their venue, or with the reception.
- Someone who does a program again pays 30% less; so does everyone in a Special program (Spl or Special in its name), but it is never 30% twice. The booking page takes it off. The prices of program_rooms already have the Special discount.
- Say which programs must be done before, when the tool names them. The booking page checks this.`;

export const BOOKING_TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: "find_programs",
    description:
      "The coming programs from the live calendar: code, dates, place, times, contribution and booking link. With a program name it gives every date of that program in the period, Special ones too; without one, each program with its dates in the period.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      required: ["program", "place", "city", "from", "to"],
      properties: {
        program: { type: "string", description: "The program's name in English letters, e.g. Siddharth Dhyan Yoga. Empty for all programs." },
        place: { type: "string", enum: ["any", "online", "murthal", "other_ashrams"], description: "murthal is the head ashram, near Delhi" },
        city: { type: "string", description: "A city, state or ashram other than Murthal, in English letters, e.g. Bhavnagar. Empty for all." },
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
      properties: { code: { type: "string", description: "The code from find_programs, e.g. RS-399. The number is also the scheduleid in a residential-link." } },
    },
  },
  {
    name: "find_centres",
    description: "The meditation centres (Dhyan Kendras) from the live list: name, address, coordinator and phone.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      required: ["place"],
      properties: { place: { type: "string", description: "A city, state or country in English letters, e.g. Pune or Gujarat. Empty for the number of centres in each state." } },
    },
  },
  {
    name: "spiritual_guides",
    description: "The Spiritual Guides who give a one-to-one hour on Zoom, with languages, contribution and the page to book.",
    strict: true,
    input_schema: { type: "object", additionalProperties: false, required: [], properties: {} },
  },
];

const MAX_DATES = 40;
const MAX_PROGRAMS = 45;
const MAX_CENTRES = 15;
/** So many days a program may have run into the period asked for: 31 December - 2 January is also a date in January. */
const SHORT = 7;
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

/** How a word sounds, by its consonants: Surti, Suratee and Surati are the same; so are Shabad and Shabda. */
const sound = (word: string) =>
  word
    .replace(/sh/g, "s").replace(/ph/g, "f").replace(/([bcdgjkpt])h/g, "$1").replace(/w/g, "v").replace(/z/g, "j").replace(/gn|gy|jn/g, "g")
    .replace(/(?!^)[aeiouy]/g, "")
    .replace(/(.)\1+/g, "$1");
/** For a name spelt in a way that `named` does not find. */
function soundsLike(p: Program, asked: string) {
  const wanted = words(asked).map(sound);
  const has = words(p.title).map(sound);
  return wanted.length > 0 && wanted.every((w) => has.includes(w));
}
const inText = (text: string, asked: string) => text.toLowerCase().includes(asked.trim().toLowerCase());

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
  const { program = "", place = "any", city = "", from = "", to = "" } = input;
  const inPlace = (await coming()).filter(
    (p) =>
      (place === "any" || (place === "online" ? p.mode === "Online" : p.mode === "Residential" && atMurthal(p) === (place === "murthal"))) &&
      (!city.trim() || inText(`${p.venue} ${p.venue_address}`, city)) &&
      (!isDay(from) || p.start_date >= from || (p.end_date >= from && daysBetween(p.start_date, p.end_date) <= SHORT)) &&
      (!isDay(to) || p.start_date <= to),
  );
  if (program.trim()) {
    const exact = inPlace.filter((p) => named(p, program));
    const found = exact.length ? exact : inPlace.filter((p) => soundsLike(p, program));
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
    return [
      `${found.length} ${found.length === 1 ? "date" : "dates"}${exact.length ? "" : `, found by a spelling similar to "${program.slice(0, 80)}"`}:`,
      ...found.slice(0, MAX_DATES).map(line),
      ...(more > 0 ? [`Later dates not shown: ${more}.`] : []),
      ...before,
    ].join("\n");
  }
  const groups = new Map<string, Program[]>();
  for (const p of inPlace) {
    const key = `${p.mode === "Online" ? "Online" : p.venue} ${programKey(p.title)}`;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  if (!groups.size) return "No programs with this place and period.";
  const more = groups.size - MAX_PROGRAMS;
  const others = (later: Program[]) =>
    later.length ? ` | also ${later.slice(0, 6).map((p) => `${dateRange(p.start_date, p.end_date)} (${p.code}${isSpecial(p) ? ", Special" : ""})`).join("; ")}${later.length > 6 ? ` and ${later.length - 6} more` : ""}` : "";
  return [
    ...[...groups.values()].slice(0, MAX_PROGRAMS).map(([first, ...later]) => line(first) + others(later)),
    ...(more > 0 ? [`${more} more programs are not shown; all are on ${PROGRAMS_PAGE}`] : []),
  ].join("\n");
}

async function findCentres(input: Record<string, string>): Promise<string> {
  const place = (input.place ?? "").trim();
  const { ok, kendras } = await getKendras();
  const page = `All centres: ${SITE_URL}/centres/`;
  if (!ok || !kendras.length) return `The list of centres can't be read right now. ${page}`;
  const states = new Map<string, number>();
  for (const k of kendras) {
    const where = k.state?.name || k.country?.name || "Other";
    states.set(where, (states.get(where) ?? 0) + 1);
  }
  const byState = `${kendras.length} centres: ${[...states].sort((a, b) => b[1] - a[1]).map(([name, n]) => `${name} ${n}`).join(", ")}.`;
  if (!place) return `${byState}\n${page}`;
  const found = kendras.filter((k) => inText([k.name, k.city, k.state?.name, k.country?.name, k.address?.full, k.address?.line1, k.address?.line2, k.address?.line3].filter(Boolean).join(" "), place));
  if (!found.length) return `No centre in "${place.slice(0, 80)}". Try the state, or offer the online programs. ${byState}\n${page}`;
  const row = (k: (typeof kendras)[number]) => {
    const address = k.address?.full || [k.address?.line1, k.address?.line2, k.address?.line3, k.city, k.state?.name, k.address?.zipcode].filter(Boolean).join(", ");
    const phones = [...new Set([...(k.phones ?? []), k.coordinator?.phone].filter(Boolean))];
    return [k.name, address, k.coordinator?.name && `coordinator ${k.coordinator.name}`, phones.length && `phone ${phones.join(", ")}`].filter(Boolean).join(" | ");
  };
  const more = found.length - MAX_CENTRES;
  return [...found.slice(0, MAX_CENTRES).map(row), ...(more > 0 ? [`${more} more are not shown; ask for the city.`] : []), page].join("\n");
}

async function spiritualGuides(): Promise<string> {
  const guides = await getGuides();
  return [
    ...guides.map((g) => `${g.name}, ${g.title} | speaks ${g.languages.join(", ")}${g.bookable ? "" : " | can't be booked online at the moment"}`),
    `One hour on Zoom. Contribution: first consultation ${rupees(FEES.new.INR)} or $${FEES.new.USD}, each later one ${rupees(FEES.followup.INR)} or $${FEES.followup.USD}.`,
    `Free times and booking: ${SITE_URL}/spiritual-guide/`,
  ].join("\n");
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
  if (name === "find_centres") return findCentres(values);
  if (name === "spiritual_guides") return spiritualGuides();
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
