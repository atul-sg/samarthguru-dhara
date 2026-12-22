import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sun } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { Band, CtaStrip, Eyebrow, PageHead, Section, SectionHead } from "@/components/ui";
import PathScene from "@/components/sadhna/PathScene";
import Burst from "@/components/sadhna/Burst";
import Seeker from "@/components/sadhna/Seeker";
import { getSadhnaPath, STAGES, SUMMIT, type SadhnaLevel } from "@/lib/sadhna";
import { dateRange } from "@/lib/format";
import { PHOTOS } from "@/lib/site";

export const metadata: Metadata = pageMeta("/sadhna-path/");
export const revalidate = 900;

function Milestone({ children }: { children: string }) {
  return (
    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sun px-3 py-1 font-head text-sm font-bold text-ink">
      <Sun size={15} /> {children}
    </span>
  );
}

/** The card beside the mountain. */
function LevelCard({ lv }: { lv: SadhnaLevel }) {
  const stage = STAGES.find((s) => lv.n <= s.to)!;
  return (
    <div className="grid gap-3">
      <p className="font-head text-sm font-bold text-muted">{stage.name}</p>
      <h2 className="text-3xl text-forest">{lv.name}</h2>
      {lv.gain && <p className="serif text-2xl leading-tight text-ink">{lv.gain}</p>}
      {lv.milestone && <Milestone>{lv.milestone}</Milestone>}
      <p>{lv.text}</p>
      {lv.pragya && (
        <p className="text-sm text-muted">
          Before this level: <b className="text-forest">{lv.pragya}</b>
        </p>
      )}
      {lv.next && (
        <p className="text-sm text-muted">
          Next dates:{" "}
          <Link href={`/upcoming-program/${lv.next.slug}/`} className="font-bold">
            {dateRange(lv.next.start_date, lv.next.end_date)}
          </Link>
        </p>
      )}
    </div>
  );
}

/** One level on the long path below the mountain. */
function Step({ lv }: { lv: SadhnaLevel }) {
  const summit = lv.n === SUMMIT;
  return (
    <li id={lv.id} className="relative scroll-mt-28 pb-9 pl-16 before:absolute before:bottom-0 before:left-[19px] before:top-0 before:w-0.5 before:bg-sun last:pb-0 last:before:hidden">
      <span
        className={`absolute left-0 grid h-10 w-10 place-items-center rounded-full font-head font-extrabold ${
          lv.milestone ? "top-4 bg-sun text-ink" : "top-0 bg-forest text-white"
        }`}
      >
        {lv.milestone && <Burst className="absolute -inset-2 fill-sun" />}
        <span className="relative">{lv.n}</span>
      </span>
      <div
        className={
          summit
            ? "grid gap-2 rounded-lg bg-night p-6 text-white"
            : lv.milestone
              ? "grid gap-2 rounded-lg border-2 border-sun bg-cream-soft p-5"
              : "grid gap-1.5 pt-1.5"
        }
      >
        {lv.milestone && <Milestone>{lv.milestone}</Milestone>}
        <h3 className={`text-xl ${summit ? "!text-white" : ""}`}>
          <Link href={lv.href} className={`no-underline hover:underline ${summit ? "text-white" : "text-ink"}`}>
            {lv.name}
          </Link>
          {lv.gain && <span className={`serif ml-2 text-lg ${summit ? "text-sun" : "text-forest"}`}>{lv.gain}</span>}
        </h3>
        <p className={summit ? "text-white/85" : "text-muted"}>{lv.text}</p>
      </div>
    </li>
  );
}

export default async function SadhnaPathPage() {
  const levels = await getSadhnaPath();
  return (
    <>
      <PageHead
        crumbs={[{ label: "Sahaj Yoga path", href: "/samarthguru-sahaj-yoga/" }, { label: "Sadhna path" }]}
        title="The seeker's path to Param Pad"
        lead="Every level of sadhna opens something new in you. Choose your level on the mountain to see where you stand, what it gives you and what comes next."
      />
      <Section>
        <PathScene levels={levels.map(({ n, name, milestone }) => ({ n, name, milestone }))} stages={STAGES} summit={SUMMIT}>
          {levels.map((lv) => (
            <LevelCard key={lv.n} lv={lv} />
          ))}
        </PathScene>
      </Section>

      <Section tone="white">
        <SectionHead title="How you grow, stage by stage" lead="At each stage the circle of your awareness widens: from within, to the cosmos, to the ultimate." />
        <div className="grid gap-16">
          {STAGES.map((stage, i) => (
            <section key={stage.name} className="grid gap-8 border-t border-line pt-10 md:grid-cols-[300px_1fr] md:gap-14">
              <div className="self-start md:sticky md:top-28">
                <Seeker stage={i + 1} grow />
                <p className="mt-4 font-head text-sm font-bold text-muted">
                  Levels {stage.from}–{stage.to}
                </p>
                <h3 className="mb-2 text-2xl !text-forest">{stage.name}</h3>
                <p>{stage.grow}</p>
              </div>
              <ol>
                {levels
                  .filter((lv) => lv.n >= stage.from && lv.n <= stage.to)
                  .map((lv) => (
                    <Step key={lv.n} lv={lv} />
                  ))}
              </ol>
            </section>
          ))}
        </div>
        <CtaStrip ask="Ask about my next level" askText="Namaste, please guide me on my next level of the Sahaj Yoga path." />
      </Section>

      <Band image={PHOTOS.steps}>
        <Eyebrow light>Start at the first step</Eyebrow>
        <h2 className="h2 mb-4">Level 1: Siddharth Dhyan Yoga</h2>
        <p className="mb-7 text-lg text-white/85">No experience needed. Three days at an ashram, or six days online, and the ladder begins.</p>
        <Link href="/siddharth-dhyan-yoga/" className="btn btn-sun">
          About Siddharth Dhyan Yoga <ArrowRight size={18} />
        </Link>
      </Band>
    </>
  );
}
