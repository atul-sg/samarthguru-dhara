"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Home, MapPin, MonitorPlay } from "lucide-react";
import type { Program } from "@/lib/cal";
import { MONTHS_LONG, dateRange, daysBetween, fmtDate, isoDay, parseDay } from "@/lib/format";
import { programImage } from "@/lib/program-images";
import { Fee, ModePill } from "../ProgramCard";
import { WhatsappIcon } from "../SocialIcons";
import { waLink } from "@/lib/site";
import RegisterButton from "@/components/RegisterButton";
import { toRegisterProgram } from "@/lib/register";
import { AcharyaName } from "@/components/AcharyaIcon";
import { useLocalize } from "@/i18n/client";

type Mode = "all" | "Residential" | "Online" | "free";
const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/** Colours of residential (offline) and online programs, shared by the grid and its legend. */
const CHIP: Record<Program["mode"], string> = {
  Residential: "bg-leaf/15 text-forest border-l-[3px] border-forest",
  Online: "bg-cream text-forest border-l-[3px] border-sun",
};

export default function CalendarView({ programs, today }: { programs: Program[]; today: string }) {
  const L = useLocalize();
  const t = parseDay(today)!;
  const [ym, setYm] = useState({ y: t.getFullYear(), m: t.getMonth() });
  const [mode, setMode] = useState<Mode>("all");
  const [day, setDay] = useState(today);
  const [open, setOpen] = useState<string>("");

  const filtered = useMemo(
    () => programs.filter((p) => (mode === "all" ? true : mode === "free" ? p.fee_text === "Free" : p.mode === mode)),
    [programs, mode],
  );

  const onDay = (iso: string) => filtered.filter((p) => p.start_date <= iso && (p.end_date || p.start_date) >= iso);

  const cells = useMemo(() => {
    const first = new Date(ym.y, ym.m, 1);
    const lead = (first.getDay() + 6) % 7;
    const count = new Date(ym.y, ym.m + 1, 0).getDate();
    const out: (string | null)[] = Array(lead).fill(null);
    for (let d = 1; d <= count; d++) out.push(isoDay(new Date(ym.y, ym.m, d)));
    while (out.length % 7) out.push(null);
    return out;
  }, [ym]);

  const minYm = { y: t.getFullYear(), m: t.getMonth() };
  const maxDate = new Date(t.getFullYear(), t.getMonth() + 12, 1);
  const canPrev = ym.y > minYm.y || ym.m > minYm.m;
  const canNext = new Date(ym.y, ym.m + 1, 1) < maxDate;
  const shift = (n: number) => {
    const d = new Date(ym.y, ym.m + n, 1);
    setYm({ y: d.getFullYear(), m: d.getMonth() });
    const firstDay = isoDay(d);
    setDay(firstDay < today ? today : firstDay);
    setOpen("");
  };

  const monthCount = useMemo(() => {
    const from = isoDay(new Date(ym.y, ym.m, 1));
    const to = isoDay(new Date(ym.y, ym.m + 1, 0));
    const inMonth = filtered.filter((p) => p.start_date <= to && (p.end_date || p.start_date) >= from);
    return { Residential: inMonth.filter((p) => p.mode === "Residential").length, Online: inMonth.filter((p) => p.mode === "Online").length };
  }, [filtered, ym]);

  const dayRows = onDay(day);
  const detail = dayRows.find((p) => p.code === open) || null;

  return L(
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button onClick={() => shift(-1)} disabled={!canPrev} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white disabled:opacity-40" aria-label="Previous month">
            <ChevronLeft size={18} />
          </button>
          <h2 className="min-w-48 text-center text-2xl text-forest">
            {MONTHS_LONG[ym.m]} {ym.y}
          </h2>
          <button onClick={() => shift(1)} disabled={!canNext} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white disabled:opacity-40" aria-label="Next month">
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="flex overflow-hidden rounded-full border border-line bg-white">
          {(
            [
              ["all", "All"],
              ["Residential", "Residential"],
              ["Online", "Online"],
              ["free", "Free"],
            ] as const
          ).map(([k, l]) => (
            <button key={k} onClick={() => setMode(k)} className={`px-4 py-2 font-head text-sm font-bold ${mode === k ? "bg-forest text-white" : "text-muted hover:text-forest"}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm" aria-label="Legend">
        <span className="font-head font-bold text-muted">Legend:</span>
        <span className="flex items-center gap-2">
          <span className={`${CHIP.Residential} inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-semibold`}>
            <Home size={12} /> Residential
          </span>
          <span className="text-muted">Offline retreat at an ashram ({monthCount.Residential} this month)</span>
        </span>
        <span className="flex items-center gap-2">
          <span className={`${CHIP.Online} inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-semibold`}>
            <MonitorPlay size={12} /> Online
          </span>
          <span className="text-muted">Live on Zoom ({monthCount.Online} this month)</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-forest text-xs font-bold text-white">{parseDay(today)!.getDate()}</span>
          <span className="text-muted">Today</span>
        </span>
      </div>

      <div className="grid grid-cols-7 overflow-hidden rounded-lg border border-line bg-line [gap:1px]">
        {DOW.map((d) => (
          <div key={d} className="bg-cream-soft py-2 text-center text-xs font-bold uppercase tracking-wide text-muted">
            {d}
          </div>
        ))}
        {cells.map((iso, i) => {
          if (!iso) return <div key={i} className="min-h-20 bg-mist/60 md:min-h-28" />;
          const rows = onDay(iso);
          const past = iso < today;
          return (
            <button
              key={iso}
              onClick={() => {
                setDay(iso);
                setOpen("");
              }}
              className={`flex min-h-20 flex-col items-stretch gap-0.5 p-1.5 text-left transition md:min-h-28 md:p-2 ${
                day === iso ? "bg-sun/30 ring-2 ring-inset ring-forest" : "bg-white hover:bg-cream-soft"
              } ${past ? "opacity-50" : ""}`}
            >
              <span className={`mb-0.5 text-sm font-bold ${iso === today ? "grid h-6 w-6 place-items-center rounded-full bg-forest text-white" : ""}`}>
                {parseDay(iso)!.getDate()}
              </span>
              <span className="hidden md:contents">
                {rows.slice(0, 3).map((p) => (
                  <span
                    key={p.code}
                    className={`truncate rounded-sm px-1.5 py-0.5 text-[11px] font-semibold ${CHIP[p.mode]}`}
                    title={`${p.title} (${p.mode === "Online" ? "Online" : "Residential"})`}
                  >
                    {p.title}
                  </span>
                ))}
                {rows.length > 3 && <span className="text-[11px] text-muted">+{rows.length - 3} more</span>}
              </span>
              {rows.length > 0 && (
                <span className="flex flex-wrap gap-0.5 md:hidden">
                  {(["Residential", "Online"] as const).map((m) => {
                    const n = rows.filter((p) => p.mode === m).length;
                    return n ? (
                      <span key={m} className={`rounded-full !border-l-0 px-1.5 text-[10px] font-bold ${CHIP[m]}`} aria-label={`${n} ${m.toLowerCase()}`}>
                        {n}
                      </span>
                    ) : null;
                  })}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-muted">Tap a date to see every program running that day.</p>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h3 className="text-2xl">{fmtDate(day)}</h3>
          <p className="mb-4 text-muted">
            {dayRows.length} {dayRows.length === 1 ? "program" : "programs"} running on this date
          </p>
          <ul className="grid gap-3">
            {dayRows.map((p) => (
              <li key={p.code}>
                <button
                  onClick={() => setOpen(p.code)}
                  className={`flex w-full items-center gap-4 rounded-lg bg-white p-3 text-left shadow-soft transition hover:ring-2 hover:ring-forest/20 ${open === p.code ? "ring-2 ring-forest" : ""}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={programImage(p.title, p.program_id)} alt="" className="h-14 w-14 shrink-0 rounded-sm object-cover" />
                  <span className="min-w-0">
                    <b className="block font-head">{p.title}</b>
                    <small className="block text-muted">
                      {p.mode} · {dateRange(p.start_date, p.end_date)}
                      {p.start_date < day ? " · continues today" : ""}
                    </small>
                    <small className="flex items-center gap-1 truncate text-muted">
                      <MapPin size={12} /> {p.venue}
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:sticky lg:top-28">
          {detail ? (
            <div className="overflow-hidden rounded-lg bg-white shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={programImage(detail.title, detail.program_id)} alt={detail.title} className="aspect-[16/9] w-full object-cover" />
              <div className="p-6">
                <ModePill mode={detail.mode} started={detail.start_date < today} />
                <h3 className="mb-1 mt-2 text-2xl">{detail.title}</h3>
                <p className="mb-4 text-muted">
                  {dateRange(detail.start_date, detail.end_date)} · {daysBetween(detail.start_date, detail.end_date)} days
                </p>
                <dl className="mb-5 grid gap-3 text-[0.95rem]">
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-muted">Where</dt>
                    <dd>{detail.venue}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-muted">Contribution</dt>
                    <dd>
                      <Fee text={detail.fee_text} />
                    </dd>
                  </div>
                  {detail.lead_acharya && (
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-wide text-muted">Lead acharya</dt>
                      <dd>
                        <AcharyaName name={detail.lead_acharya} photos={detail.acharya_photos} />
                      </dd>
                    </div>
                  )}
                  {detail.parts.flatMap((pt) => pt.sessions).length > 0 && (
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-wide text-muted">Sessions</dt>
                      <dd>
                        {detail.parts
                          .flatMap((pt) => pt.sessions)
                          .map((s, i) => (
                            <span key={i} className="block">
                              {s.time}{" "}
                              {s.acharya && (
                                <span className="text-muted">
                                  · <AcharyaName name={s.acharya} photos={detail.acharya_photos} size={20} />
                                </span>
                              )}
                            </span>
                          ))}
                      </dd>
                    </div>
                  )}
                </dl>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/upcoming-program/${detail.slug}/`} className="btn btn-ghost btn-sm">
                    Full details
                  </Link>
                  <RegisterButton program={toRegisterProgram(detail)} className="btn btn-leaf btn-sm">
                    Register <ArrowUpRight size={15} />
                  </RegisterButton>
                  <a href={waLink(`Namaste, I have a question about ${detail.title} (${dateRange(detail.start_date, detail.end_date)}).`)} target="_blank" rel="noopener" className="btn btn-sm text-forest">
                    <WhatsappIcon width={16} height={16} /> Ask a question
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-forest/30 p-8 text-center text-muted">
              {dayRows.length ? "Pick a program to see its schedule, venue and contribution." : "Pick another date to see what is running."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
