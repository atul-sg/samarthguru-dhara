import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Video } from "lucide-react";
import { AcharyaName } from "./AcharyaIcon";
import type { Program } from "@/lib/cal";
import { MONTHS, dateRange, daysBetween, parseDay } from "@/lib/format";
import RegisterButton from "@/components/RegisterButton";
import { toRegisterProgram } from "@/lib/register";
import { Fee, ModePill } from "@/components/ProgramCard";

/**
 * Each ashram gets its own brand colour, so a list reads by place at a glance:
 * Murthal forest, Madhopur night, Karma sun, online programs cream. [background, main text, soft text]
 */
// Karma is checked first: "Sahajanand" would otherwise match Anand Dham.
const ASHRAM_TONES: [RegExp, [string, string, string]][] = [
  [/karma|bikramganj|sahajanand/i, ["bg-sun", "text-ink", "text-ink/70"]],
  [/murthal|sonipat/i, ["bg-forest", "text-white", "text-white/80"]],
  [/madhopur|pathankot|anand dham/i, ["bg-night", "text-white", "text-white/80"]],
];
const ONLINE_TONE: [string, string, string] = ["bg-cream", "text-forest", "text-forest/75"];

const tone = (p: Program): [string, string, string] =>
  p.mode === "Online" ? ONLINE_TONE : (ASHRAM_TONES.find(([re]) => re.test(p.venue))?.[1] ?? ["bg-forest", "text-white", "text-white/80"]);

/** A program card without a photo: a date block, then the facts that tell retreats apart. */
export default function ProgramTile({ p, today }: { p: Program; today?: string }) {
  const started = !!today && p.start_date < today;
  const days = daysBetween(p.start_date, p.end_date);
  const d = parseDay(p.start_date);
  const [block, ink, soft] = tone(p);
  return (
    <article className="card card-link flex h-full flex-row">
      <Link
        href={`/upcoming-program/${p.slug}/`}
        className={`flex w-[68px] shrink-0 sm:w-[84px] flex-col items-center justify-center gap-0.5 no-underline ${block} ${ink}`}
        aria-label={`${p.title}, ${dateRange(p.start_date, p.end_date)}`}
      >
        <span className={`font-head text-[0.8rem] font-bold uppercase tracking-wider ${soft}`}>{d ? MONTHS[d.getMonth()] : ""}</span>
        <span className="font-head text-[2.2rem] font-bold leading-none">{d ? d.getDate() : ""}</span>
        <span className={`text-[0.75rem] ${soft}`}>{d ? d.getFullYear() : ""}</span>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-5">
        <ModePill mode={p.mode} started={started} />
        <h3 className="text-[1.15rem] leading-snug">
          <Link href={`/upcoming-program/${p.slug}/`} className="text-ink no-underline hover:text-forest">
            {p.title}
          </Link>
        </h3>
        <ul className="grid gap-1 text-[0.92rem] text-muted">
          {p.mode === "Online" ? (
            <li className="flex items-center gap-2">
              <Video size={16} className="shrink-0 text-forest" /> Live on Zoom
            </li>
          ) : (
            <li className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0 text-forest" /> <span>{p.venue}</span>
            </li>
          )}
          <li className="flex items-center gap-2">
            <Clock size={16} className="shrink-0 text-forest" /> {dateRange(p.start_date, p.end_date)} · {days} {days === 1 ? "day" : "days"}
          </li>
          {p.acharyas.length > 0 && (
            <li className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {p.acharyas.map((a) => (
                <AcharyaName key={a} name={a} photos={p.acharya_photos} size={22} />
              ))}
            </li>
          )}
        </ul>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <span className="text-[0.95rem]">
            <Fee text={p.fee_text} />
          </span>
          <div className="flex gap-2">
            <Link href={`/upcoming-program/${p.slug}/`} className="btn btn-ghost btn-sm">
              Details
            </Link>
            <RegisterButton program={toRegisterProgram(p)} className="btn btn-leaf btn-sm">
              Register <ArrowUpRight size={16} />
            </RegisterButton>
          </div>
        </div>
      </div>
    </article>
  );
}
