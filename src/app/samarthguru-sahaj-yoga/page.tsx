import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { Band, CtaStrip, Eyebrow, PageHead, Section } from "@/components/ui";
import Tabs from "@/components/Tabs";
import ReadMore from "@/components/ReadMore";
import { PATH_LEVELS, type PathLevel } from "@/lib/content";
import { getProgramCatalogue, getUpcoming, type Program, type ProgramInfo } from "@/lib/cal";
import { dateRange, slugify } from "@/lib/format";
import { guideDays, guideFor, HATH_PROGRAMS, KARMA_PROGRAMS, programKey, TITLE_LINE, type GuideProgram } from "@/lib/program-guide";
import { cleanHtml } from "@/lib/sanitize";
import { PHOTOS } from "@/lib/site";
import RegisterButton from "@/components/RegisterButton";
import { toRegisterProgram } from "@/lib/register";

export const metadata: Metadata = pageMeta("/samarthguru-sahaj-yoga/");
export const revalidate = 900;

function NextDates({ next }: { next: Program }) {
  return (
    <div className="mt-1 flex flex-wrap items-center gap-3 rounded-sm bg-cream-soft px-4 py-3">
      <span className="text-sm">
        Next {next.mode === "Online" ? "online" : "residential"}: <b>{dateRange(next.start_date, next.end_date)}</b>
        {next.mode !== "Online" && ` · ${next.venue}`}
      </span>
      <span className="ml-auto flex gap-2">
        <Link href={`/upcoming-program/${next.slug}/`} className="btn btn-ghost btn-sm">
          Full details
        </Link>
        <RegisterButton program={toRegisterProgram(next)} className="btn btn-leaf btn-sm">
          Register <ArrowUpRight size={15} />
        </RegisterButton>
      </span>
    </div>
  );
}

function Rung({ lv, info, next }: { lv: PathLevel; info?: ProgramInfo; next?: Program }) {
  const prereqs = (info?.requiredPrograms || []).map((r) => (typeof r === "string" ? r : r.name || "")).filter(Boolean);
  const bhakti = lv.n > 14;
  return (
    <li id={slugify(lv.name)} className="grid scroll-mt-28 grid-cols-[56px_1fr] overflow-hidden rounded-lg bg-white shadow-[0_2px_10px_rgba(33,33,33,.07)]">
      <span className={`flex items-center justify-center font-head text-lg font-extrabold text-white ${bhakti ? "bg-[#b5651d]" : "bg-forest"}`}>{lv.n}</span>
      <div className="grid gap-2 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-xl">
            {lv.href ? (
              <Link href={lv.href} className="text-ink no-underline hover:text-forest">
                {lv.name}
              </Link>
            ) : (
              lv.name
            )}
            {lv.en && <span className="serif ml-2 text-lg font-normal text-forest">{lv.en}</span>}
          </h3>
          <span className="text-sm text-muted">{lv.n === 28 ? "6 Days Offline" : "3 Days Offline / 6 Days Online"}</span>
        </div>
        <p className="text-sm">
          {lv.pragya ? (
            <>
              Essential Pragya: <b className="text-forest">{lv.pragya}</b>
            </>
          ) : (
            <span className="text-muted">No Pragya prerequisite</span>
          )}
        </p>
        {info?.description?.html ? (
          <ReadMore html={cleanHtml(info.description.html.replace(TITLE_LINE, ""))} />
        ) : (
          info === undefined && <p className="text-sm text-muted">Description coming soon.</p>
        )}
        {prereqs.length > 0 && (
          <p className="text-sm text-muted">
            Before this level: {prereqs.slice(0, 6).join(", ")}
            {prereqs.length > 6 && ` and ${prereqs.length - 6} more`}
          </p>
        )}
        {next && <NextDates next={next} />}
      </div>
    </li>
  );
}

/** A Hath Yoga or Karma Yoga program. */
function LivingProgram({ g, next }: { g: GuideProgram; next?: Program }) {
  const days = guideDays(g);
  return (
    <li id={slugify(g.name)} className="grid scroll-mt-28 content-start gap-2 rounded-lg bg-white p-5 shadow-[0_2px_10px_rgba(33,33,33,.07)]">
      <h3 className="text-xl">
        {g.name}
        {g.en && <span className="serif ml-2 text-lg font-normal text-forest">{g.en}</span>}
      </h3>
      {days && <p className="text-sm font-semibold text-forest">{days}</p>}
      <p className="text-[0.95rem] text-muted">{g.text}</p>
      {g.before && (
        <p className="text-sm">
          Essential before: <b className="text-forest">{g.before}</b>
        </p>
      )}
      {next && <NextDates next={next} />}
    </li>
  );
}

export default async function PathPage() {
  const [catalogue, { programs, today }] = await Promise.all([getProgramCatalogue(), getUpcoming(365)]);
  const byName = new Map<string, ProgramInfo>();
  for (const p of catalogue) if (!byName.has(programKey(p.name))) byName.set(programKey(p.name), p);
  const loaded = catalogue.length > 0;

  const ladder = (levels: PathLevel[]) => (
    <ol className="grid gap-4">
      {levels.map((lv) => {
        const info = byName.get(programKey(lv.name));
        const next = info
          ? programs.find((p) => p.program_id === info.id && p.start_date >= today)
          : programs.find((p) => programKey(p.title) === programKey(lv.name) && p.start_date >= today);
        return <Rung key={lv.n} lv={lv} info={info ?? (loaded ? ({} as ProgramInfo) : undefined)} next={next} />;
      })}
    </ol>
  );

  const living = (list: GuideProgram[]) => (
    <ul className="grid gap-4 md:grid-cols-2">
      {list.map((g) => (
        <LivingProgram key={g.name} g={g} next={programs.find((p) => p.start_date >= today && guideFor(p.title) === g)} />
      ))}
    </ul>
  );

  return (
    <>
      <PageHead
        crumbs={[{ label: "Sahaj Yoga path" }]}
        eyebrow="28 levels, and programs for living"
        title="The Sahaj Yoga path"
        lead="Based on the revelations of ancient Masters and his own experience, Samarthguru Siddharth Aulia has laid out the whole of spirituality in a scientific way. Fourteen levels of Gyan Yoga take you from the first breath of meditation to Nirvaan. Fourteen levels of Bhakti Yoga open after them and carry that realisation into love and remembrance. Hath Yoga and Karma Yoga bring health and excellence to everyday life."
      />
      <Section>
        <p className="mb-8 rounded-lg border-l-4 border-gold bg-cream-soft p-5 text-[0.98rem]">
          <b>Essential Pragya.</b> Each level is to be completed before the next. From level 4 onwards each also has an essential wisdom
          (Pragya) program to be completed before it. This applies to every seeker, in India and abroad; only seekers above the age of 65
          are exempt. <a href="#essential-pragya">See the full list</a>
        </p>
        <Link href="/sadhna-path/" className="btn btn-sun mb-8 max-w-full !whitespace-normal">
          See the path to Param Pad as a journey <ArrowRight size={18} />
        </Link>
        <Tabs
          tabs={[
            {
              key: "gyan",
              label: "Gyan Yoga · levels 1–14",
              content: (
                <>
                  <p className="lead mb-6">
                    Enlightened living: discovering the soul, your True Self, and making it your identity instead of the body. It begins with Siddharth Dhyan Yoga and rises, level by level, through sound, light, elixir, word,
                    energy, wellness, consciousness, realisation, bliss and love to Adwait, Kaivalya and Nirvaan.
                  </p>
                  {ladder(PATH_LEVELS.filter((l) => l.n <= 14))}
                </>
              ),
            },
            {
              key: "bhakti",
              label: "Bhakti Yoga · levels 15–28",
              content: (
                <>
                  <p className="lead mb-6">
                    Devotional living: discovering Godliness and falling in love with it. It opens after all 14 Gyan Yoga levels are complete. Sumiran deepens into Pad, and Pad into Charaiveti
                    — the eternal celebration that never ends. Level 28 is held over 6 days, offline.
                  </p>
                  {ladder(PATH_LEVELS.filter((l) => l.n > 14))}
                </>
              ),
            },
            {
              key: "hath",
              label: "Hath Yoga · healthy living",
              content: (
                <>
                  <p className="lead mb-6">Healthy living for body, mind and soul: 15 programs, held offline as well as online.</p>
                  {living(HATH_PROGRAMS)}
                </>
              ),
            },
            {
              key: "karma",
              label: "Karma Yoga · proactive living",
              content: (
                <>
                  <p className="lead mb-6">Working for excellence and living a proactive, blissful life: 26 programs.</p>
                  {living(KARMA_PROGRAMS)}
                </>
              ),
            },
          ]}
        />
        <section id="essential-pragya" className="mt-14 scroll-mt-28">
          <h2 className="h2 mb-6">Essential Pragya programs, level by level</h2>
          <div className="overflow-x-auto rounded-lg bg-white shadow-soft">
            <table className="w-full text-left">
              <thead className="bg-forest text-white">
                <tr>
                  <th className="px-3 py-3 font-head sm:px-5">Level</th>
                  <th className="px-3 py-3 font-head sm:px-5">Program</th>
                  <th className="px-3 py-3 font-head sm:px-5">Essential Pragya</th>
                </tr>
              </thead>
              <tbody>
                {PATH_LEVELS.filter((l) => l.pragya).map((l) => (
                  <tr key={l.n} className="border-t border-line">
                    <td className="px-3 py-2.5 sm:px-5">{l.n}</td>
                    <td className="px-3 py-2.5 font-semibold sm:px-5">{l.name}</td>
                    <td className="px-3 py-2.5 text-forest sm:px-5">{l.pragya}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <CtaStrip ask="Ask about my next level" askText="Namaste, please guide me on my next level of the Sahaj Yoga path." />
      </Section>
      <Band image={PHOTOS.steps}>
        <Eyebrow light>Start at the first step</Eyebrow>
        <h2 className="h2 mb-4">Level 1: Siddharth Dhyan Yoga</h2>
        <p className="mb-7 text-lg text-white/85">No experience needed. Three days at an ashram, or six days online, and the ladder begins.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/siddharth-dhyan-yoga/" className="btn btn-sun">
            About Siddharth Dhyan Yoga <ArrowRight size={18} />
          </Link>
          <Link href="/upcoming-program/" className="btn btn-ghost-light">
            Register for a program
          </Link>
        </div>
      </Band>
    </>
  );
}
