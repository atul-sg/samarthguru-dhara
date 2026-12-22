"use client";

import { useMemo, useState } from "react";
import type { Program } from "@/lib/cal";
import ProgramTile from "../ProgramTile";
import { useLocalize } from "@/i18n/client";

const FILTERS = [
  ["all", "All"],
  ["online", "Online"],
  ["ashram", "At an ashram"],
  ["free", "Free"],
] as const;

export default function HomePrograms({ programs, today }: { programs: Program[]; today: string }) {
  const L = useLocalize();
  const [tab, setTab] = useState<(typeof FILTERS)[number][0]>("all");
  const shown = useMemo(() => {
    const rows = programs.filter((p) =>
      tab === "online" ? p.mode === "Online" : tab === "ashram" ? p.mode === "Residential" : tab === "free" ? p.fee_text === "Free" : true,
    );
    // one card per programme name keeps the row varied
    const seen = new Set<string>();
    return rows.filter((p) => !seen.has(p.title.toLowerCase()) && seen.add(p.title.toLowerCase())).slice(0, 6);
  }, [programs, tab]);

  return L(
    <>
      <div className="mb-8 flex flex-wrap gap-2" role="tablist">
        {FILTERS.map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`rounded-full border px-4 py-1.5 font-head text-sm font-bold transition ${
              tab === k ? "border-forest bg-forest text-white" : "border-line bg-white text-muted hover:border-forest hover:text-forest"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {shown.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {shown.map((p) => (
            <ProgramTile key={p.code} p={p} today={today} />
          ))}
        </div>
      ) : (
        <p className="rounded-lg bg-white p-8 text-center text-muted shadow-soft">No programmes in this group just now — see the full calendar for later dates.</p>
      )}
    </>
  );
}
