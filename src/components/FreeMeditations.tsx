import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AcharyaName } from "@/components/AcharyaIcon";
import BookButton from "@/components/BookButton";
import { Fee } from "@/components/ProgramCard";
import { Section, SectionHead } from "@/components/ui";
import { toBookable } from "@/lib/booking";
import { getUpcoming, type Program } from "@/lib/cal";
import { MONTHS, dateRange, parseDay } from "@/lib/format";
import { PHOTOS } from "@/lib/site";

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
    <Section id="free-live-meditations" tone="night" className="mt-16 scroll-mt-16">
      <SectionHead light eyebrow="Live on Zoom" title="Free live meditation programs" lead="An Acharya leads each meditation live. Here is the next date of each one, in India time." />
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {[...next.values()].map((p, i) => (
          <Meditation key={p.code} p={p} first={i === 0} />
        ))}
      </ul>
      <Link href="/online-meditation-programs/" className="btn btn-ghost-light mt-9">
        See online programs <ArrowRight size={18} />
      </Link>
    </Section>
  );
}

/** One meditation. The first to come is twice as wide and has a photo. */
function Meditation({ p, first }: { p: Program; first: boolean }) {
  const d = parseDay(p.start_date)!;
  const time = sessionTime(p);
  return (
    <li className={`flex overflow-hidden rounded-lg bg-white text-ink shadow-soft ${first ? "md:col-span-2" : ""}`}>
      <div className="flex w-[76px] shrink-0 flex-col items-center justify-center bg-sun py-4 text-night sm:w-[84px]" data-theme="light">
        <span className="font-head text-[0.8rem] font-bold uppercase tracking-wider">{MONTHS[d.getMonth()]}</span>
        <span className="font-head text-[2.2rem] font-bold leading-none">{d.getDate()}</span>
        <span className="text-[0.75rem]">{d.getFullYear()}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-5">
        {time && <p className="serif mb-1 text-xl text-forest">{time}</p>}
        <h3 className={`mb-2 leading-snug ${first ? "text-2xl" : "text-lg"}`}>
          <Link href={`/upcoming-program/${p.slug}/`} className="text-ink no-underline hover:text-forest" aria-label={`${p.title}, ${dateRange(p.start_date, p.end_date)}`}>
            {p.title}
          </Link>
        </h3>
        {/* One only: the calendar at times has the same name twice, spelled "Amolji" and "Amol Ji". */}
        {p.lead_acharya && (
          <p className="mb-4 text-[0.95rem] text-muted">
            <AcharyaName name={p.lead_acharya} photos={p.acharya_photos} size={24} />
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
          <Fee text={p.fee_text} />
          <BookButton program={toBookable(p)} className="btn btn-leaf btn-sm">
            Book <ArrowUpRight size={15} />
          </BookButton>
        </div>
      </div>
      {first && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={PHOTOS.onlineSession} alt="Joining a live online meditation session from home" loading="lazy" className="hidden w-[38%] shrink-0 object-cover sm:block" />
      )}
    </li>
  );
}
