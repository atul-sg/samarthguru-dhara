import type { Metadata } from "next";
import { SEO, SITE_URL, ldJson, pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Brain, Clock, HandHeart, Heart, Leaf, Sun } from "lucide-react";
import { Band, Crumbs, CtaStrip, Eyebrow, Section } from "@/components/ui";
import Tabs from "@/components/Tabs";
import ReadMore from "@/components/ReadMore";
import Burst from "@/components/sadhna/Burst";
import Seeker from "@/components/sadhna/Seeker";
import { PATH_LEVELS, type PathLevel } from "@/lib/content";
import { getProgramCatalogue, getUpcoming, type Program, type ProgramInfo } from "@/lib/cal";
import { dateRange, slugify } from "@/lib/format";
import { guideFor, HATH_PROGRAMS, KARMA_PROGRAMS, listedProgram, programKey, TITLE_LINE, type GuideProgram, type ListedProgram } from "@/lib/program-guide";
import { milestoneOf, STAGES } from "@/lib/sadhna";
import { cleanHtml } from "@/lib/sanitize";
import { PHOTOS } from "@/lib/site";
import BookButton from "@/components/BookButton";
import { toBookable } from "@/lib/booking";

export const metadata: Metadata = pageMeta("/samarthguru-sahaj-yoga/");
export const revalidate = 900;

const PATH_LD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "The 28 levels of Samarthguru Sahaj Yoga",
  description: SEO["/samarthguru-sahaj-yoga/"].description,
  numberOfItems: PATH_LEVELS.length,
  itemListElement: PATH_LEVELS.map((lv) => ({
    "@type": "ListItem",
    position: lv.n,
    name: lv.name,
    url: `${SITE_URL}${lv.href ?? `/samarthguru-sahaj-yoga/#${slugify(lv.name)}`}`,
  })),
};

/** The date to show for a program: the first that can be booked here (online or Murthal), or else the first anywhere. */
const nextOf = (dates: Program[]) => dates.find((p) => p.booking_url) || dates[0];

/** The next dates of a program, with its details and booking. */
function NextDates({ next, className = "" }: { next: Program; className?: string }) {
  return (
    <div className={className}>
      <p className="text-sm text-muted">Next {next.mode === "Online" ? "online" : "residential"}</p>
      <p className="font-head font-bold">{dateRange(next.start_date, next.end_date)}</p>
      {next.mode !== "Online" && <p className="text-sm text-muted">{next.venue}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <BookButton program={toBookable(next)} className="btn btn-leaf btn-sm">
          Book <ArrowUpRight size={15} />
        </BookButton>
        <Link href={`/upcoming-program/${next.slug}/`} className="py-2 font-head text-sm font-bold">
          Full details
        </Link>
      </div>
    </div>
  );
}

/** The description without what the page shows beside it: the English name and the Essential Pragya. */
const levelText = (html: string) =>
  cleanHtml(
    html
      .replace(TITLE_LINE, "")
      .replace(/\s*It is mandatory to do [^<]+? for all participants below 65 years\./gi, "")
      .replace(/<p>(\s|&nbsp;)*<\/p>/gi, ""),
  );

function Level({ lv, info, next }: { lv: PathLevel; info?: ProgramInfo; next?: Program }) {
  const milestone = milestoneOf(info?.description?.html);
  return (
    <li
      id={slugify(lv.name)}
      className="relative grid scroll-mt-28 grid-cols-[44px_1fr] gap-x-4 px-5 py-7 before:absolute before:bottom-0 before:left-[41px] before:top-0 before:w-0.5 before:bg-sun-soft first:before:top-8 last:before:bottom-auto last:before:h-8 sm:gap-x-6 sm:px-8 sm:before:left-[53px] lg:grid-cols-[44px_1fr_260px]"
    >
      <span className={`relative grid h-11 w-11 place-items-center rounded-full font-head text-lg font-extrabold ${milestone ? "bg-sun text-ink" : "bg-forest text-white"}`}>
        {milestone && <Burst className="absolute -inset-2 fill-sun" />}
        <span className="relative">{lv.n}</span>
      </span>
      <div className="grid content-start gap-2.5">
        <div>
          <h3 className="text-[1.35rem]">
            {lv.href ? (
              <Link href={lv.href} className="text-ink no-underline hover:text-forest">
                {lv.name}
              </Link>
            ) : (
              lv.name
            )}
          </h3>
          {lv.en && <p className="serif text-xl leading-snug text-forest">{lv.en}</p>}
        </div>
        {milestone && (
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sun px-3 py-1 font-head text-sm font-bold text-ink">
            <Sun size={15} /> {milestone}
          </span>
        )}
        {info?.description?.html ? (
          <ReadMore html={levelText(info.description.html)} />
        ) : (
          info === undefined && <p className="text-sm text-muted">Description coming soon.</p>
        )}
        <ul className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-muted">
          <li className="flex items-center gap-2">
            <Clock size={15} className="shrink-0 text-forest" />
            <span>{lv.n === 28 ? "6 Days Offline" : "3 Days Offline / 6 Days Online"}</span>
          </li>
          {lv.pragya && (
            <li className="flex items-start gap-2">
              <BookOpen size={15} className="mt-1 shrink-0 text-forest" />
              <span>
                Essential Pragya: <b className="text-forest">{lv.pragya}</b>
              </span>
            </li>
          )}
        </ul>
      </div>
      {next && <NextDates next={next} className="col-start-2 mt-5 lg:col-start-3 lg:mt-0 lg:border-l lg:border-line lg:pl-6" />}
    </li>
  );
}

/** A Hath Yoga or Karma Yoga program. */
function LivingProgram({ g, next }: { g: ListedProgram; next?: Program }) {
  return (
    <li id={slugify(g.name)} className="flex scroll-mt-28 flex-col rounded-lg bg-white p-6 shadow-[0_2px_10px_rgba(33,33,33,.07)]">
      <h3 className="text-xl">{g.name}</h3>
      {g.en && <p className="serif text-xl leading-snug text-forest">{g.en}</p>}
      <div className="rich mb-4 mt-3 text-[0.95rem] text-muted [&>p:last-child]:mb-0" dangerouslySetInnerHTML={{ __html: g.html }} />
      <ul className="mt-auto grid gap-1.5 text-sm text-muted">
        {g.days && (
          <li className="flex items-center gap-2">
            <Clock size={15} className="shrink-0 text-forest" />
            <span>{g.days}</span>
          </li>
        )}
        {g.before && (
          <li className="flex items-start gap-2">
            <BookOpen size={15} className="mt-1 shrink-0 text-forest" />
            <span>
              Essential before: <b className="text-forest">{g.before}</b>
            </span>
          </li>
        )}
      </ul>
      {next && <NextDates next={next} className="mt-5 border-t border-line pt-4" />}
    </li>
  );
}

/** The Essential Pragya of each level, for one half of the path. */
function PragyaTable({ title, levels }: { title: string; levels: PathLevel[] }) {
  return (
    <div>
      <h3 className="mb-3 text-xl">{title}</h3>
      <table className="w-full text-left">
        <thead className="border-b-2 border-sun text-sm text-muted">
          <tr>
            <th className="w-14 py-2 font-head">Level</th>
            <th className="py-2 pr-3 font-head">Program</th>
            <th className="py-2 font-head">Essential Pragya</th>
          </tr>
        </thead>
        <tbody>
          {levels.map((l) => (
            <tr key={l.n} className="border-b border-line align-top">
              <td className="py-2.5 font-head font-extrabold text-forest">{l.n}</td>
              <td className="py-2.5 pr-3">{l.name}</td>
              <td className="py-2.5 font-semibold text-forest">{l.pragya}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function PathPage() {
  const [catalogue, { programs, today }] = await Promise.all([getProgramCatalogue(), getUpcoming(365)]);
  const byName = new Map<string, ProgramInfo>();
  for (const p of catalogue) if (!byName.has(programKey(p.name))) byName.set(programKey(p.name), p);
  const loaded = catalogue.length > 0;

  const level = (lv: PathLevel) => {
    const info = byName.get(programKey(lv.name));
    const next = nextOf(programs.filter((p) => p.start_date >= today && (info ? p.program_id === info.id : programKey(p.title) === programKey(lv.name))));
    return <Level key={lv.n} lv={lv} info={info ?? (loaded ? ({} as ProgramInfo) : undefined)} next={next} />;
  };

  /** The stages of growth that make up the levels of Gyan Yoga or Bhakti Yoga. */
  const ladder = (from: number, to: number) => (
    <div className="grid gap-10">
      {STAGES.map((stage, i) => {
        if (stage.from < from || stage.to > to) return null;
        const gyan = to <= 14;
        return (
          <section key={stage.name} className="overflow-hidden rounded-lg bg-white shadow-soft">
            <header className={`flex items-center gap-5 px-5 py-5 sm:gap-7 sm:px-8 ${gyan ? "bg-night text-white" : "bg-sun"}`}>
              <Seeker stage={i + 1} grow tone={gyan ? "text-white" : "text-night"} className="hidden h-24 w-24 shrink-0 sm:block" />
              <div>
                <p className={`font-head text-sm font-bold ${gyan ? "text-sun" : "text-night"}`}>
                  Levels {stage.from}–{stage.to}
                </p>
                <h2 className={`mb-1 text-2xl ${gyan ? "!text-white" : "!text-night"}`}>{stage.name}</h2>
                <p className={`max-w-2xl ${gyan ? "text-white/85" : "text-ink"}`}>{stage.grow}</p>
              </div>
            </header>
            <ol className="divide-y divide-line">{PATH_LEVELS.filter((l) => l.n >= stage.from && l.n <= stage.to).map(level)}</ol>
          </section>
        );
      })}
    </div>
  );

  const pragyaNote = (
    <p className="rounded-lg bg-cream p-5 text-[0.98rem]">
      <b>Essential Pragya.</b> Each level is to be completed before the next. From level 4 onwards each also has an essential wisdom
      (Pragya) program to be completed before it. This applies to every seeker, in India and abroad; only seekers above the age of 65
      are exempt. <a href="#essential-pragya">See the full list</a>
    </p>
  );

  const living = (list: GuideProgram[]) => (
    <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {list.map((g) => (
        <LivingProgram key={g.name} g={listedProgram(g.name, catalogue)} next={nextOf(programs.filter((p) => p.start_date >= today && guideFor(p.title) === g))} />
      ))}
    </ul>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(PATH_LD)} />
      <section className="relative overflow-hidden bg-night pb-32 pt-10 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTOS.river} alt="" className="absolute inset-0 h-full w-full object-cover object-[75%_40%]" />
        <div className="absolute inset-0 bg-night/75 md:bg-transparent md:bg-gradient-to-r md:from-night md:from-25% md:via-night/80 md:via-55% md:to-night/10" />
        <div className="wrap relative">
          <Crumbs items={[{ label: "Sahaj Yoga path" }]} light />
          <div className="rise max-w-2xl">
            <Eyebrow light>28 levels, and programs for living</Eyebrow>
            <h1 className="mb-5 !text-white" style={{ fontSize: "clamp(2.4rem, 5vw, 3.8rem)" }}>The Sahaj Yoga path</h1>
            <p className="mb-8 text-lg text-white/90">
              Based on the revelations of ancient Masters and his own experience, Samarthguru Siddharth Aulia has laid out the whole of spirituality in a scientific way. Fourteen levels of Gyan Yoga take you from the first breath of meditation to Nirvaan. Fourteen levels of Bhakti Yoga open after them and carry that realisation into love and remembrance. Hath Yoga and Karma Yoga bring health and excellence to everyday life.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/sadhna-path/" className="btn btn-sun max-w-full !whitespace-normal">
                See the path to Param Pad as a journey <ArrowRight size={18} />
              </Link>
              <Link href="/siddharth-dhyan-yoga/" className="btn btn-ghost-light">
                Start at the first step
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Section className="!pt-0">
        <div className="relative z-10 -mt-16">
        <Tabs
          cards
          tabs={[
            {
              key: "gyan",
              label: "Gyan Yoga",
              note: "Levels 1–14",
              icon: <Brain size={20} />,
              content: (
                <>
                  <div className="mb-10 grid items-start gap-8 lg:grid-cols-2">
<p className="lead">
                    Enlightened living: discovering the soul, your True Self, and making it your identity instead of the body. It begins with Siddharth Dhyan Yoga and rises, level by level, through sound, light, elixir, word,
                    energy, wellness, consciousness, realisation, bliss and love to Adwait, Kaivalya and Nirvaan.
                  </p>
{pragyaNote}
</div>
                  {ladder(1, 14)}
                </>
              ),
            },
            {
              key: "bhakti",
              label: "Bhakti Yoga",
              note: "Levels 15–28",
              icon: <Heart size={20} />,
              content: (
                <>
                  <div className="mb-10 grid items-start gap-8 lg:grid-cols-2">
<p className="lead">
                    Devotional living: discovering Godliness and falling in love with it. It opens after all 14 Gyan Yoga levels are complete. Sumiran deepens into Pad, and Pad into Charaiveti
                    — the eternal celebration that never ends. Level 28 is held over 6 days, offline.
                  </p>
{pragyaNote}
</div>
                  {ladder(15, 28)}
                </>
              ),
            },
            {
              key: "hath",
              label: "Hath Yoga",
              note: "Healthy living",
              icon: <Leaf size={20} />,
              content: (
                <>
                  <p className="lead mb-6">Healthy living for body, mind and soul: 15 programs, held offline as well as online.</p>
                  {living(HATH_PROGRAMS)}
                </>
              ),
            },
            {
              key: "karma",
              label: "Karma Yoga",
              note: "Proactive living",
              icon: <HandHeart size={20} />,
              content: (
                <>
                  <p className="lead mb-6">Working for excellence and living a proactive, blissful life: 26 programs.</p>
                  {living(KARMA_PROGRAMS)}
                </>
              ),
            },
          ]}
        />
        </div>
      </Section>

      <Section tone="white" id="essential-pragya" className="scroll-mt-20">
        <h2 className="h2 mb-8">Essential Pragya programs, level by level</h2>
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <PragyaTable title="Gyan Yoga" levels={PATH_LEVELS.filter((l) => l.pragya && l.n <= 14)} />
          <PragyaTable title="Bhakti Yoga" levels={PATH_LEVELS.filter((l) => l.pragya && l.n > 14)} />
        </div>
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
            Book a program
          </Link>
        </div>
      </Band>
    </>
  );
}
