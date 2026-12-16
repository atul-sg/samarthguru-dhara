"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Program } from "@/lib/cal";
import { MONTHS, parseDay } from "@/lib/format";
import ProgramCard from "../ProgramCard";

export type Mode = "all" | "Online" | "Residential" | "free";
const PAGE = 12;

const monthKey = (iso: string) => iso.slice(0, 7);
const monthLabel = (key: string) => {
  const d = parseDay(key + "-01")!;
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export default function ProgramsExplorer({ programs, today, initialMode = "all" }: { programs: Program[]; today: string; initialMode?: Mode }) {
  const running = programs.filter((p) => p.start_date < today);
  const upcoming = programs.filter((p) => p.start_date >= today);
  const months = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of upcoming) m.set(monthKey(p.start_date), (m.get(monthKey(p.start_date)) || 0) + 1);
    return [...m.entries()];
  }, [upcoming]);
  const venues = useMemo(
    () => [...new Set(upcoming.filter((p) => p.mode === "Residential").map((p) => p.venue))].sort((a, b) => a.localeCompare(b)),
    [upcoming],
  );

  const [month, setMonth] = useState<string>("");
  const [mode, setMode] = useState<Mode>(initialMode);
  const [venue, setVenue] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [showRunning, setShowRunning] = useState(false);

  const match = (p: Program) =>
    (mode === "all" || (mode === "free" ? p.fee_text === "Free" : p.mode === mode)) && (!venue || p.venue === venue);

  const list = upcoming.filter((p) => (!month || monthKey(p.start_date) === month) && match(p));
  const runningList = running.filter(match);

  const groups = useMemo(() => {
    const g: [string, Program[]][] = [];
    for (const p of list.slice(0, shown)) {
      const k = monthKey(p.start_date);
      const last = g[g.length - 1];
      if (last && last[0] === k) last[1].push(p);
      else g.push([k, [p]]);
    }
    return g;
  }, [list, shown]);

  const reset = (fn: () => void) => {
    fn();
    setShown(PAGE);
  };

  return (
    <div>
      {/* month strip */}
      <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => reset(() => setMonth(""))}
          className={`shrink-0 rounded-lg border px-4 py-2 text-left font-head transition ${!month ? "border-forest bg-forest text-white" : "border-line bg-white hover:border-forest"}`}
        >
          <b className="block text-sm">Upcoming</b>
          <small className={!month ? "text-white/80" : "text-muted"}>{upcoming.length} programs</small>
        </button>
        {months.map(([k, n]) => (
          <button
            key={k}
            onClick={() => reset(() => setMonth(k))}
            className={`shrink-0 rounded-lg border px-4 py-2 text-left font-head transition ${month === k ? "border-forest bg-forest text-white" : "border-line bg-white hover:border-forest"}`}
          >
            <b className="block text-sm">{monthLabel(k)}</b>
            <small className={month === k ? "text-white/80" : "text-muted"}>{n}</small>
          </button>
        ))}
      </div>

      {/* filters */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <select value={mode} onChange={(e) => reset(() => setMode(e.target.value as Mode))} className="input !w-auto" aria-label="Mode">
          <option value="all">All modes</option>
          <option value="Online">Online</option>
          <option value="Residential">Residential</option>
          <option value="free">Free programmes</option>
        </select>
        <select value={venue} onChange={(e) => reset(() => setVenue(e.target.value))} className="input !w-auto max-w-full" aria-label="Venue">
          <option value="">All venues</option>
          {venues.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <p className="text-sm text-muted">
          {list.length} programs {month ? `in ${monthLabel(month)}` : "coming up"} · {runningList.length} already running
        </p>
      </div>

      {groups.length ? (
        groups.map(([k, rows]) => (
          <div key={k} className="mb-10">
            <h3 className="mb-5 font-head text-xl text-forest">
              {monthLabel(k)} · <span className="text-muted">{rows.length} programs</span>
            </h3>
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map((p) => (
                <ProgramCard key={p.code} p={p} today={today} />
              ))}
            </div>
          </div>
        ))
      ) : (
        <p className="rounded-lg bg-white p-8 text-center text-muted shadow-soft">No programmes match these filters.</p>
      )}

      {shown < list.length && (
        <div className="mb-12 text-center">
          <button onClick={() => setShown(shown + PAGE)} className="btn btn-forest">
            Show more programmes <ChevronDown size={18} />
          </button>
          <p className="mt-2 text-sm text-muted">{list.length - shown} more programs to show</p>
        </div>
      )}

      {runningList.length > 0 && (
        <div className="rounded-lg bg-white p-6 shadow-soft">
          <h3 className="mb-1 text-xl">Already running</h3>
          <p className="mb-5 text-muted">These programs started earlier and are still running.</p>
          {showRunning ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {runningList.map((p) => (
                <ProgramCard key={p.code} p={p} today={today} />
              ))}
            </div>
          ) : (
            <button onClick={() => setShowRunning(true)} className="btn btn-ghost">
              Show {runningList.length} more
            </button>
          )}
        </div>
      )}
    </div>
  );
}
