import Link from "next/link";
import { CalendarDays, MapPin, ArrowUpRight } from "lucide-react";
import type { Program } from "@/lib/cal";
import { dateRange, daysBetween, FEE_HINT, FEE_MEMBERS, FEE_ON_REQUEST } from "@/lib/format";
import { programImage } from "@/lib/program-images";
import RegisterButton from "@/components/RegisterButton";
import { toRegisterProgram } from "@/lib/register";
import { AcharyaName } from "./AcharyaIcon";

export function Fee({ text }: { text: string }) {
  if (text === FEE_ON_REQUEST)
    return (
      <span className="cursor-help border-b border-dotted border-muted text-muted" title={FEE_HINT}>
        {text}
      </span>
    );
  if (text === FEE_MEMBERS) return <span className="text-muted">{text}</span>;
  if (text === "Free") return <span className="font-bold text-leaf-dark">Free</span>;
  return <span className="font-bold text-ink">{text}</span>;
}

export function ModePill({ mode, started }: { mode: string; started?: boolean }) {
  return (
    <span className="flex gap-1.5">
      <span className={`pill ${mode === "Online" ? "!bg-sky-100 !text-sky-800" : "!bg-leaf/15 !text-forest"}`}>{mode}</span>
      {started && <span className="pill !bg-sun/40 !text-ink">Ongoing</span>}
    </span>
  );
}

export default function ProgramCard({ p, today }: { p: Program; today?: string }) {
  const started = !!today && p.start_date < today;
  const days = daysBetween(p.start_date, p.end_date);
  return (
    <article className="card card-link h-full">
      <Link href={`/upcoming-program/${p.slug}/`} className="block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={programImage(p.title, p.program_id)} alt={p.title} loading="lazy" className="aspect-[4/3] w-full bg-mist object-cover" />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <ModePill mode={p.mode} started={started} />
        <h3 className="text-[1.2rem]">
          <Link href={`/upcoming-program/${p.slug}/`} className="text-ink no-underline hover:text-forest">
            {p.title}
          </Link>
        </h3>
        <ul className="grid gap-1 text-[0.92rem] text-muted">
          <li className="flex items-center gap-2">
            <CalendarDays size={16} className="text-forest" /> {dateRange(p.start_date, p.end_date)} · {days} {days === 1 ? "day" : "days"}
          </li>
          {p.mode !== "Online" && (
            <li className="flex items-center gap-2">
              <MapPin size={16} className="text-forest" /> {p.venue}
            </li>
          )}
          {p.lead_acharya && (
            <li className="flex items-center gap-2">
              <AcharyaName name={p.lead_acharya} photos={p.acharya_photos} size={22} />
            </li>
          )}
        </ul>
        <div className="mt-auto pt-2 text-[0.95rem]">
          <Fee text={p.fee_text} />
        </div>
        <div className="flex gap-2 pt-1">
          <Link href={`/upcoming-program/${p.slug}/`} className="btn btn-ghost btn-sm flex-1">
            Full details
          </Link>
          <RegisterButton program={toRegisterProgram(p)} className="btn btn-leaf btn-sm flex-1">
            Register <ArrowUpRight size={16} />
          </RegisterButton>
        </div>
      </div>
    </article>
  );
}
