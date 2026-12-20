"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { Program } from "@/lib/cal";
import { MONTHS, parseDay } from "@/lib/format";
import ProgramCard from "../ProgramCard";
import ProgramTile from "../ProgramTile";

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
  const venues = useMemo(
    () => [...new Set(upcoming.filter((p) => p.mode === "Residential").map((p) => p.venue))].sort((a, b) => a.localeCompare(b)),
    [upcoming],
  );

  const acharyas = useMemo(
    // Only acharyas who teach a listed schedule of this page's mode (online ones on the online page).
    () => {
      const listed = programs.filter((p) => initialMode === "all" || p.mode === initialMode);
      return [...new Set(listed.flatMap((p) => p.acharyas).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    },
    [programs, initialMode],
  );
  // The online page has no venues to pick from, so it searches by program and acharya instead.
  const online = initialMode === "Online";
  // Retreat lists repeat the same few photos, so the offline page uses photo-free tiles.
  const tiles = initialMode === "Residential";
  const Card = tiles ? ProgramTile : ProgramCard;

  const [month, setMonth] = useState<string>("");
  const [query, setQuery] = useState("");
  const [acharya, setAcharya] = useState("");
  const [mode, setMode] = useState<Mode>(initialMode);
  const [venue, setVenue] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [showRunning, setShowRunning] = useState(false);

  const q = query.trim().toLowerCase();
  const match = (p: Program) =>
    (mode === "all" || (mode === "free" ? p.fee_text === "Free" : p.mode === mode)) &&
    (!venue || p.venue === venue) &&
    (!acharya || p.acharyas.includes(acharya)) &&
    (!q || p.title.toLowerCase().includes(q) || p.acharyas.some((a) => a.toLowerCase().includes(q)));

  // Month tabs count only what the filters let through, so the online page doesn't count retreats.
  const matching = upcoming.filter(match);
  const months: [string, number][] = [];
  for (const p of matching) {
    const k = monthKey(p.start_date);
    const last = months[months.length - 1];
    if (last && last[0] === k) last[1]++;
    else months.push([k, 1]);
  }
  const list = matching.filter((p) => !month || monthKey(p.start_date) === month);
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
          <small className={!month ? "text-white/80" : "text-muted"}>{matching.length} programs</small>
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
        {online ? (
          <>
            <label className="relative w-full sm:w-72">
              <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => reset(() => setQuery(e.target.value))}
                placeholder="Search program or acharya"
                aria-label="Search program or acharya"
                className="input !pl-10"
              />
            </label>
            <select value={acharya} onChange={(e) => reset(() => setAcharya(e.target.value))} className="input !w-auto max-w-full" aria-label="Acharya">
              <option value="">All acharyas</option>
              {acharyas.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </>
        ) : (
          <>
            {/* The offline page lists ashram programs only, so it has no mode to pick. */}
            {initialMode !== "Residential" && (
              <select value={mode} onChange={(e) => reset(() => setMode(e.target.value as Mode))} className="input !w-auto" aria-label="Mode">
                <option value="all">All modes</option>
                <option value="Online">Online</option>
                <option value="Residential">Residential</option>
                <option value="free">Free programmes</option>
              </select>
            )}
            <select value={venue} onChange={(e) => reset(() => setVenue(e.target.value))} className="input !w-auto max-w-full" aria-label="Venue">
              <option value="">{initialMode === "Residential" ? "All ashrams" : "All venues"}</option>
              {venues.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </>
        )}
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
            <div className={tiles ? "grid gap-5 md:grid-cols-2" : "grid gap-7 sm:grid-cols-2 lg:grid-cols-3"}>
              {rows.map((p) => (
                <Card key={p.code} p={p} today={today} />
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
            <div className={tiles ? "grid gap-5 md:grid-cols-2" : "grid gap-7 sm:grid-cols-2 lg:grid-cols-3"}>
              {runningList.map((p) => (
                <Card key={p.code} p={p} today={today} />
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
