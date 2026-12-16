import Link from "next/link";
import { getAnnouncement } from "@/lib/cal";
import { dateRange } from "@/lib/format";
import RegisterButton from "@/components/RegisterButton";
import { toRegisterProgram } from "@/lib/register";

/** The yellow bar at the very top: the next programme starting, with a register button. */
export default async function Announcement() {
  const next = await getAnnouncement().catch(() => null);
  return (
    <div className="bg-sun text-ink">
      <div className="wrap flex min-h-[38px] flex-wrap items-center justify-center gap-x-4 gap-y-1 py-1.5 text-center text-[0.95rem]">
        {next ? (
          <>
            <span>
              <span className="serif text-[1.05rem]">{next.soon ? "Starting soon:" : "Next on the path:"}</span>{" "}
              <b className="font-head">{next.program.title}</b> · {dateRange(next.program.start_date, next.program.end_date)} ·{" "}
              {next.program.mode === "Online" ? "Online" : next.program.venue}
            </span>
            <RegisterButton program={toRegisterProgram(next.program)} className="btn btn-forest btn-sm !min-h-[30px] !py-1">
              Register now!
            </RegisterButton>
          </>
        ) : (
          <>
            <span>
              <span className="serif text-[1.05rem]">Begin with</span> <b className="font-head">Siddharth Dhyan Yoga</b> · at an ashram or online
            </span>
            <Link href="/upcoming-program/" className="btn btn-forest btn-sm !min-h-[30px] !py-1">
              See dates
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
