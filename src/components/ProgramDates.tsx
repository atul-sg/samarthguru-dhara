import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import BookButton from "@/components/BookButton";
import { Fee } from "@/components/ProgramCard";
import type { Program } from "@/lib/cal";
import { toBookable } from "@/lib/booking";
import { dateRange } from "@/lib/format";
import { waLink } from "@/lib/site";

/** The next dates of one program, each with its details page and its Book button. */
export default function ProgramDates({ name, dates }: { name: string; dates: Program[] }) {
  return (
    <div>
      <h4 className="mb-2 text-base text-forest">Next dates</h4>
      {dates.length === 0 ? (
        <a href={waLink(`Namaste, please share the next dates for ${name}.`)} target="_blank" rel="noopener" className="btn btn-ghost btn-sm w-fit">
          Ask for dates
        </a>
      ) : (
        <ul className="divide-y divide-line rounded-lg bg-white px-4 shadow-soft">
          {dates.map((p) => (
            <li key={p.code} className="flex items-center justify-between gap-4 py-3">
              <div>
                <Link href={`/upcoming-program/${p.slug}/`} className="font-head font-bold">
                  {dateRange(p.start_date, p.end_date)}
                </Link>
                <p className="text-sm text-muted">{p.mode === "Online" ? "Online" : p.venue}</p>
                <p className="text-sm">
                  <Fee text={p.fee_text} />
                </p>
              </div>
              <BookButton program={toBookable(p)} className="btn btn-leaf btn-sm shrink-0">
                Book <ArrowUpRight size={16} />
              </BookButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
