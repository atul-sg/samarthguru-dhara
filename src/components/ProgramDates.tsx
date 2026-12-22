import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import BookButton from "@/components/BookButton";
import { Fee } from "@/components/ProgramCard";
import type { Program } from "@/lib/cal";
import { toBookable } from "@/lib/booking";
import { dateRange } from "@/lib/format";
import { waLink } from "@/lib/site";

/** How many dates show before "More dates". */
const SHOWN = 3;

function DateList({ dates }: { dates: Program[] }) {
  return (
    <ul className="divide-y divide-line">
      {dates.map((p) => (
        <li key={p.code} className="flex items-center justify-between gap-4 py-3">
          <div>
            <Link href={`/upcoming-program/${p.slug}/`} className="font-head font-bold">
              {dateRange(p.start_date, p.end_date)}
            </Link>
            <p className="flex flex-wrap gap-x-3 text-sm text-muted">
              <span>{p.mode === "Online" ? "Online" : p.venue}</span>
              <Fee text={p.fee_text} />
            </p>
          </div>
          <BookButton program={toBookable(p)} className="btn btn-leaf btn-sm shrink-0">
            Book <ArrowUpRight size={16} />
          </BookButton>
        </li>
      ))}
    </ul>
  );
}

/** The next dates of one program, each with its details page and its Book button. */
export default function ProgramDates({ name, dates }: { name: string; dates: Program[] }) {
  const more = dates.slice(SHOWN);
  return (
    <div>
      <h4 className="mb-2 text-base text-forest">Next dates</h4>
      {dates.length === 0 ? (
        <a href={waLink(`Namaste, please share the next dates for ${name}.`)} target="_blank" rel="noopener" className="btn btn-ghost btn-sm w-fit">
          Ask for dates
        </a>
      ) : (
        <div className="rounded-lg bg-white px-4 shadow-soft">
          <DateList dates={dates.slice(0, SHOWN)} />
          {more.length > 0 && (
            <details className="group border-t border-line">
              <summary className="flex cursor-pointer list-none items-center gap-1 py-3 font-head text-sm font-bold text-forest [&::-webkit-details-marker]:hidden">
                More dates <ChevronDown size={16} className="transition-transform group-open:rotate-180" />
              </summary>
              <div className="border-t border-line">
                <DateList dates={more} />
              </div>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
