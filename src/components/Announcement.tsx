"use client";

import Link from "next/link";
import { CircleUser } from "lucide-react";
import type { getAnnouncement } from "@/lib/cal";
import { dateRange } from "@/lib/format";
import BookButton from "@/components/BookButton";
import { toBookable } from "@/lib/booking";
import { SocialLinks } from "@/components/SocialIcons";
import { useLocalize } from "@/i18n/client";
import { MEMBER_LOGIN_URL } from "@/lib/site";

/** Opens the members' app; near-black, so that it stands out on the yellow bar and differs from the green booking button. */
function MemberLogin({ className = "" }: { className?: string }) {
  const L = useLocalize();
  return L(
    <a
      href={MEMBER_LOGIN_URL}
      className={`btn btn-sm !min-h-[30px] !px-3.5 !py-1 bg-ink text-light shadow-sm hover:bg-black ${className}`}
    >
      <CircleUser size={16} aria-hidden /> Member login
    </a>,
  );
}

/** The yellow bar at the very top: the next programme starting, with a register button, the member login, and the social links on wide screens. */
export default function Announcement({ next }: { next: Awaited<ReturnType<typeof getAnnouncement>> }) {
  const L = useLocalize();
  return L(
    <div className="bg-sun text-ink">
      <div className="wrap xl:grid xl:grid-cols-[1fr_auto_1fr] xl:items-center xl:gap-4">
        <span className="hidden xl:block" />
        <div className="flex min-h-[38px] flex-wrap items-center justify-center gap-x-4 gap-y-1 py-1.5 text-center text-[0.95rem]">
          {next ? (
            <>
              <span>
                <span className="serif text-[1.05rem]">{next.soon ? "Starting soon:" : "Next on the path:"}</span>{" "}
                <b className="font-head">{next.program.title}</b> · {dateRange(next.program.start_date, next.program.end_date)} ·{" "}
                {next.program.mode === "Online" ? "Online" : next.program.venue}
              </span>
              <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                <BookButton program={toBookable(next.program)} className="btn btn-forest btn-sm !min-h-[30px] !py-1">
                  Book now!
                </BookButton>
                <MemberLogin className="xl:hidden" />
              </span>
            </>
          ) : (
            <>
              <span>
                <span className="serif text-[1.05rem]">Begin with</span> <b className="font-head">Siddharth Dhyan Yoga</b> · at an ashram or online
              </span>
              <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                <Link href="/upcoming-program/" className="btn btn-forest btn-sm !min-h-[30px] !py-1">
                  See dates
                </Link>
                <MemberLogin className="xl:hidden" />
              </span>
            </>
          )}
        </div>
        <div className="hidden items-center justify-end gap-4 xl:flex">
          <MemberLogin />
          <SocialLinks only={["Facebook", "Instagram", "X", "YouTube"]} size={28} />
        </div>
      </div>
    </div>
  );
}
