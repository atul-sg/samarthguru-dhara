import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Crumbs, Eyebrow, Section, SectionHead } from "@/components/ui";
import KendraFinder from "@/components/KendraFinder";
import { getKendras } from "@/lib/cal";
import { cityPath, kendraCities } from "@/lib/kendra-cities";
import { PHOTOS } from "@/lib/site";
import Link from "next/link";

export const metadata: Metadata = pageMeta("/centres/");
export const revalidate = 900;

export default async function CentresPage() {
  const { ok, kendras } = await getKendras();
  const countries = new Set(kendras.map((k) => k.country?.id).filter((x) => x != null)).size;
  const cities = new Set(kendras.map((k) => (k.city || "").trim()).filter(Boolean)).size;
  const byRegion = Map.groupBy(kendraCities(kendras), (c) => c.region);
  return (
    <>
      <section className="relative flex min-h-[420px] items-center overflow-hidden bg-night text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTOS.groupSitting} alt="" className="absolute inset-0 h-full w-full object-cover object-[70%_25%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-night/95 via-night/70 to-night/20" />
        <div className="wrap relative z-10 py-20">
          <Eyebrow light>Meditate near home</Eyebrow>
          <h1 className="h1 mb-4 !text-white">Dhyan Kendras</h1>
          <p className="max-w-xl text-lg text-white/85">
            Our meditation centres hold regular Dhyan Yoga sittings, satsangs and group practice. Find the one closest to you and simply
            walk in.
          </p>
        </div>
      </section>
      <Section>
        <Crumbs items={[{ label: "Dhyan Kendras" }]} />
        <div className="grid grid-cols-3 gap-6 rounded-[22px] bg-sun p-8 md:p-10">
          {[
            [ok ? kendras.length : 74, "Dhyan Kendras"],
            [ok ? countries : 6, "Countries"],
            [ok ? cities : 65, "Cities"],
          ].map(([n, l]) => (
            <div key={l as string}>
              <b className="block font-head text-[clamp(2rem,4vw,3.2rem)] leading-none text-forest">{n}</b>
              <span className="text-ink/80">{l}</span>
            </div>
          ))}
        </div>
      </Section>
      <Section tone="mist">
        <SectionHead eyebrow="Find a centre near you" title="Search the Dhyan Kendras" />
        {ok ? (
          <KendraFinder kendras={kendras} />
        ) : (
          <p className="rounded-lg bg-white p-8 text-center text-muted shadow-soft">Centres could not be loaded right now. Please try again shortly.</p>
        )}
      </Section>
      {ok && (
        <Section>
          <SectionHead title="Meditation centres by city" />
          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {[...byRegion].map(([region, list]) => (
              <div key={region}>
                <h3 className="mb-3 text-lg">{region}</h3>
                <ul className="flex flex-wrap gap-x-4 gap-y-2">
                  {list.map((c) => (
                    <li key={c.slug}>
                      <Link href={cityPath(c)}>{c.city}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
