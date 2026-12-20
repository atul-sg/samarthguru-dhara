import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHead, Section } from "@/components/ui";
import ProgramsExplorer, { type Mode } from "@/components/programs/ProgramsExplorer";
import { getUpcoming } from "@/lib/cal";
import { PHOTOS } from "@/lib/site";
import { programImage } from "@/lib/program-images";

export default async function ProgramsView({
  mode = "all",
  title = "Programs & retreats",
  eyebrow = "Learn, breathe, awaken",
  lead = "Residential retreats at our ashrams, online courses and workshops guided by Samarthguru Siddharth Aulia and his teachers.",
}: {
  mode?: Mode;
  title?: string;
  eyebrow?: string;
  lead?: string;
}) {
  const { ok, programs, today } = await getUpcoming(365);
  return (
    <>
      <PageHead
        crumbs={title === "Programs & retreats" ? [{ label: "Programs" }] : [{ label: "Programs", href: "/upcoming-program/" }, { label: title }]}
        eyebrow={eyebrow}
        title={title}
        lead={lead}
      />
      <Section>
        <div className="mb-14 grid gap-6 md:grid-cols-3">
          {[
            { img: PHOTOS.varHall, t: "Program families", d: "The four families of programs on the Sahaj Yoga path, and where each one leads.", cta: "Explore families", href: "/program-families/" },
            { img: programImage("Siddharth Dhyan Yoga"), t: "Siddharth Dhyan Yoga", d: "The first step: three days at an ashram or six days online, with the Buddha's eightfold path made practical.", cta: "See the program", href: "/siddharth-dhyan-yoga/" },
            { img: PHOTOS.yogaClass, t: "Siddharth Yogapeeth", d: "RYT-200 teacher training and AYUSH-linked online yoga courses at Madhopur.", cta: "See the courses", href: "/siddharth-yogapeeth/" },
          ].map((c) => (
            <Link key={c.t} href={c.href} className="card card-link flex-row items-stretch no-underline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.img} alt={c.t} className="w-28 shrink-0 object-cover" />
              <div className="flex flex-col gap-1 p-5">
                <h3 className="text-lg">{c.t}</h3>
                <p className="flex-1 text-sm text-muted">{c.d}</p>
                <span className="inline-flex items-center gap-1 font-head text-sm font-bold text-forest">
                  {c.cta} <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>
        {ok ? (
          <ProgramsExplorer programs={programs} today={today} initialMode={mode} />
        ) : (
          <p className="rounded-lg bg-white p-8 text-center text-muted shadow-soft">
            The live calendar could not be reached just now. Please try again in a moment, or{" "}
            <a href="https://cal.samarthgurudhara.org" target="_blank" rel="noopener">
              open the calendar directly
            </a>
            .
          </p>
        )}
      </Section>
    </>
  );
}
