import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock } from "lucide-react";
import { AcharyaName } from "@/components/AcharyaIcon";
import BookButton from "@/components/BookButton";
import { Section, SectionHead } from "@/components/ui";
import { toBookable } from "@/lib/booking";
import { getUpcoming, type Program } from "@/lib/cal";
import { MONTHS, dateRange, parseDay } from "@/lib/format";

/** "Vajra Meditation (Hindi)" and "Vajra Meditation (Eng)" are one meditation, held in turn in each language. */
const meditation = (title: string) => title.replace(/\s*\((?:eng|english|hindi|e|h)\)\s*$/i, "").trim().toLowerCase();

/** The calendar's "11.00 -12.30 pm", "11am -12.30 pm" and "6-7 pm", all written "11:00–12:30 pm". */
const plainTime = (time: string) =>
  time
    .replace(/(\d)\.(\d\d)/g, "$1:$2")
    .replace(/\b0(\d)/g, (all, d: string, at: number, text: string) => (text[at - 1] === ":" ? all : d))
    .replace(/\s*(?:[-–]|\bto\b)\s*/g, "–")
    .replace(/(\d)\s*([ap]m)/gi, (_, d: string, half: string) => `${d} ${half.toLowerCase()}`);

/** When the day's session is, or "" while the calendar has no time. */
const sessionTime = (p: Program) => plainTime(p.parts[0]?.sessions.find((s) => /\d/.test(s.time))?.time ?? "");

/** Every free meditation of the live calendar with its earliest coming date (owner, 2027-01-01). */
export default async function FreeMeditations() {
  const { programs, today } = await getUpcoming();
  const next = new Map<string, Program>();
  // The programs come in order of date, so the first of each is its earliest.
  for (const p of programs) {
    const key = meditation(p.title);
    if (p.fee_text === "Free" && p.start_date >= today && !next.has(key)) next.set(key, p);
  }
  if (!next.size) return null;
  return (
    <Section id="free-live-meditations" className="scroll-mt-16 !pb-0">
      <SectionHead eyebrow="Live on Zoom" title="Free live meditation programs" lead="An Acharya leads each meditation live. Here is the next date of each one, in India time." />
      <ul className="grid gap-4 lg:grid-cols-2">
        {[...next.values()].map((p) => {
          const d = parseDay(p.start_date)!;
          const time = sessionTime(p);
          return (
            <li key={p.code} className="flex overflow-hidden rounded-lg bg-white shadow-soft">
              <div className="flex w-[68px] shrink-0 flex-col items-center justify-center bg-cream py-3 text-forest sm:w-[84px]">
                <span className="font-head text-[0.8rem] font-bold uppercase tracking-wider">{MONTHS[d.getMonth()]}</span>
                <span className="font-head text-[2rem] font-bold leading-none">{d.getDate()}</span>
                <span className="text-[0.75rem]">{d.getFullYear()}</span>
              </div>
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:flex-nowrap sm:px-5">
                <div className="min-w-0 flex-1 basis-40">
                  <h3 className="mb-1 text-[1.1rem] leading-snug">
                    <Link href={`/upcoming-program/${p.slug}/`} className="text-ink no-underline hover:text-forest" aria-label={`${p.title}, ${dateRange(p.start_date, p.end_date)}`}>
                      {p.title}
                    </Link>
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.92rem] text-muted">
                    {time && (
                      <span className="flex items-center gap-1.5">
                        <Clock size={15} className="shrink-0 text-forest" /> <span>{time}</span>
                      </span>
                    )}
                    {/* One only: the calendar at times has the same name twice, spelled "Amolji" and "Amol Ji". */}
                    {p.lead_acharya && <AcharyaName name={p.lead_acharya} photos={p.acharya_photos} size={22} />}
                  </div>
                </div>
                <BookButton program={toBookable(p)} className="btn btn-leaf btn-sm shrink-0">
                  Book <ArrowUpRight size={16} />
                </BookButton>
              </div>
            </li>
          );
        })}
      </ul>
      <Link href="/online-meditation-programs/" className="mt-7 inline-flex items-center gap-1 font-head font-bold text-forest">
        See online programs <ArrowRight size={16} />
      </Link>
    </Section>
  );
}
