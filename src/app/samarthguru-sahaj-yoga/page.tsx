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
import { cleanHtml } from "@/lib/sanitize";
import { PHOTOS } from "@/lib/site";
import RegisterButton from "@/components/RegisterButton";
import { toRegisterProgram } from "@/lib/register";

export const metadata: Metadata = pageMeta("/samarthguru-sahaj-yoga/");
export const revalidate = 900;

/** "Ananda Yoga", "Anand Yoga" and "Siddharth Dhyan yoga" all compare the same. */
const norm = (s: string) =>
  String(s || "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(spl|special)\b/g, " ")
    .replace(/[^a-z]+/g, "")
    .replace(/ananda/g, "anand")
    .replace(/nirvaan/g, "nirvan")
    .replace(/shabd(a)?/g, "shabd")
    .replace(/yog(a)?$/g, "yoga");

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
          <ReadMore html={cleanHtml(info.description.html)} />
        ) : (
          info === undefined && <p className="text-sm text-muted">Description coming soon.</p>
        )}
        {prereqs.length > 0 && (
          <p className="text-sm text-muted">
            Before this level: {prereqs.slice(0, 6).join(", ")}
            {prereqs.length > 6 && ` and ${prereqs.length - 6} more`}
          </p>
        )}
        {next && (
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
        )}
      </div>
    </li>
  );
}

export default async function PathPage() {
  const [catalogue, { programs, today }] = await Promise.all([getProgramCatalogue(), getUpcoming(365)]);
  const byName = new Map<string, ProgramInfo>();
  for (const p of catalogue) if (!byName.has(norm(p.name))) byName.set(norm(p.name), p);
  const loaded = catalogue.length > 0;

  const ladder = (levels: PathLevel[]) => (
    <ol className="grid gap-4">
      {levels.map((lv) => {
        const info = byName.get(norm(lv.name));
        const next = info
          ? programs.find((p) => p.program_id === info.id && p.start_date >= today)
          : programs.find((p) => norm(p.title) === norm(lv.name) && p.start_date >= today);
        return <Rung key={lv.n} lv={lv} info={info ?? (loaded ? ({} as ProgramInfo) : undefined)} next={next} />;
      })}
    </ol>
  );

  return (
    <>
      <PageHead
        crumbs={[{ label: "Sahaj Yoga path" }]}
        eyebrow="28 levels, one ladder"
        title="The Sahaj Yoga path"
        lead="Fourteen levels of Gyan Yoga take you from the first breath of meditation to Nirvaan. Fourteen levels of Bhakti Yoga open after them and carry that realisation into love and remembrance. Every level is a retreat of its own: 3 days offline or 6 days online."
      />
      <Section>
        <p className="mb-8 rounded-lg border-l-4 border-gold bg-cream-soft p-5 text-[0.98rem]">
          <b>Essential Pragya.</b> From level 4 onwards each level has one wisdom (Pragya) program to be done alongside it. Seekers above
          the age of 65 are not required to do them.
        </p>
        <Tabs
          tabs={[
            {
              key: "gyan",
              label: "Gyan Yoga · levels 1–14",
              content: (
                <>
                  <p className="lead mb-6">
                    The path of knowing. It begins with Siddharth Dhyan Yoga and rises, level by level, through sound, light, elixir, word,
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
                    Open after all 14 Gyan Yoga levels are complete. The path of loving: Sumiran deepens into Pad, and Pad into Charaiveti
                    — the eternal celebration that never ends. Level 28 is held over 6 days, offline.
                  </p>
                  {ladder(PATH_LEVELS.filter((l) => l.n > 14))}
                </>
              ),
            },
          ]}
        />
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
