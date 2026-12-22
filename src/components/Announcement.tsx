"use client";

import Link from "next/link";
import type { getAnnouncement } from "@/lib/cal";
import { dateRange } from "@/lib/format";
import RegisterButton from "@/components/RegisterButton";
import { toRegisterProgram } from "@/lib/register";
import { SocialLinks } from "@/components/SocialIcons";
import { useLocalize } from "@/i18n/client";

/** The yellow bar at the very top: the next programme starting, with a register button, and the social links on wide screens. */
export default function Announcement({ next }: { next: Awaited<ReturnType<typeof getAnnouncement>> }) {
  const L = useLocalize();
  return L(
    <div className="bg-sun text-ink">
      <div className="wrap xl:grid xl:grid-cols-[1fr_auto_1fr] xl:items-center">
        <span className="hidden xl:block" />
        <div className="flex min-h-[38px] flex-wrap items-center justify-center gap-x-4 gap-y-1 py-1.5 text-center text-[0.95rem]">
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
        <SocialLinks only={["Facebook", "Instagram", "X", "YouTube"]} size={28} className="hidden justify-end xl:flex" />
      </div>
    </div>
  );
}
