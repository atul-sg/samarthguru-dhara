import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHead } from "@/components/ui";
import Burst from "@/components/sadhna/Burst";
import { MountainArt, POINTS } from "@/components/sadhna/Mountain";
import Seeker from "@/components/sadhna/Seeker";
import { getSadhnaPath, STAGES, SUMMIT } from "@/lib/sadhna";

/** Home page: the path to Param Pad at a glance, leading to the full page. */
export default async function SadhnaPreview() {
  const levels = await getSadhnaPath();
  return (
    <section className="section bg-white">
      <div className="wrap">
        <SectionHead
          center
          title="The seeker's path to Param Pad"
          lead="From the first breath of meditation to the summit: see how you grow at every stage, and the Enlightenments that mark the way."
        />
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <Link
            href="/sadhna-path/"
            aria-label="Open the sadhna path"
            data-theme="light"
            className="relative block h-[420px] overflow-hidden rounded-lg bg-gradient-to-b from-sun via-sun-soft to-cream-soft shadow-soft dark:brightness-[.8] sm:h-[540px]"
          >
            <span
              className="absolute left-1/2 top-[15.5%] aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: "radial-gradient(circle, #fff 0%, #fff8e1 22%, transparent 68%)" }}
            />
            <MountainArt level={SUMMIT} summit={SUMMIT} last={levels.length} />
            {levels.map((lv) => (
              <span
                key={lv.n}
                className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center ${lv.milestone ? "h-11 w-11 sm:h-14 sm:w-14" : "h-3 w-3"}`}
                style={{ left: `${POINTS[lv.n - 1][0]}%`, top: `${POINTS[lv.n - 1][1]}%` }}
              >
                {lv.milestone ? (
                  <>
                    <Burst className="absolute inset-0 fill-sun drop-shadow" />
                    <span className="relative font-head text-sm font-extrabold text-ink sm:text-base">{lv.n}</span>
                  </>
                ) : (
                  <span className={`h-full w-full rounded-full ${lv.n > SUMMIT ? "bg-forest" : "bg-sun"}`} />
                )}
              </span>
            ))}
            <span className="absolute right-[59%] top-[13.5%] font-head text-base font-extrabold text-night sm:text-xl">Param Pad</span>
          </Link>
          <div>
            <ol className="grid gap-5">
              {STAGES.map((stage, i) => (
                <li key={stage.name} className="flex items-center gap-4">
                  <Seeker stage={i + 1} className="h-20 w-20 shrink-0" />
                  <div>
                    <h3 className="text-lg">{stage.name}</h3>
                    <p className="text-sm text-muted">
                      Levels {stage.from}–{stage.to}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/sadhna-path/" className="btn btn-leaf mt-8">
              See your place on the path <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
