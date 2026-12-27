import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { SITE_URL, ldJson, pageMeta } from "@/lib/seo";
import { Band, Crumbs, Eyebrow, Section, SectionHead } from "@/components/ui";
import YouTube from "@/components/YouTube";
import { WhatsappIcon } from "@/components/SocialIcons";
import { PHOTOS, waLink } from "@/lib/site";
import { PODCASTS, seconds, watchUrl, type Podcast } from "@/lib/podcasts";

export const metadata: Metadata = pageMeta("/podcasts/");

const day = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).replace("Sept", "Sep");

const structured = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  url: `${SITE_URL}/podcasts/`,
  itemListElement: PODCASTS.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "VideoObject",
      name: p.title,
      description: p.summary,
      thumbnailUrl: p.picture ? new URL(p.picture, SITE_URL).href : `https://i.ytimg.com/vi/${p.id}/hqdefault.jpg`,
      uploadDate: `${p.date}T00:00:00+05:30`,
      duration: `PT${seconds(p.length)}S`,
      embedUrl: `https://www.youtube.com/embed/${p.id}`,
    },
  })),
};

/** A sound wave bent into the rays of a sun, around the photo in the header. */
const RAYS = Array.from({ length: 90 }, (_, i) => {
  const height = 8 + 40 * Math.abs(Math.sin(i * 0.42) * Math.cos(i * 0.14 + 0.5));
  return { angle: i * 4, height: Math.round(height) };
});

function SunWave() {
  return (
    <svg viewBox="-250 -250 500 500" aria-hidden className="absolute inset-0 h-full w-full animate-[spin_180s_linear_infinite] text-sun motion-reduce:animate-none">
      {RAYS.map(({ angle, height }) => (
        <rect key={angle} x={-2} y={-194 - height} width={4} height={height} rx={2} fill="currentColor" transform={`rotate(${angle})`} />
      ))}
    </svg>
  );
}

/** Moments of the talk, folded away; each opens YouTube at that time. */
function Moments({ podcast: p }: { podcast: Podcast }) {
  if (!p.moments) return null;
  return (
    <details className="group">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 font-head text-sm font-bold text-forest [&::-webkit-details-marker]:hidden">
        <span>Key moments</span> <ChevronDown size={16} aria-hidden className="transition group-open:rotate-180" />
      </summary>
      <ul className="mt-2 divide-y divide-line text-[0.95rem]">
        {p.moments.map(([time, about]) => (
          <li key={time}>
            <a href={watchUrl(p.id, time)} target="_blank" rel="noopener" className="flex gap-3 py-2 text-ink no-underline hover:text-forest">
              <span className="w-14 shrink-0 font-semibold tabular-nums text-forest">{time}</span>
              <span>{about}</span>
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

function ShowName({ podcast: p }: { podcast: Podcast }) {
  return (
    <p className="flex flex-wrap gap-x-2 font-head text-sm font-bold text-forest">
      <span>{p.show}</span>
      {p.episode && <span className="font-medium text-muted">{p.episode}</span>}
    </p>
  );
}

function OnYouTube({ podcast: p }: { podcast: Podcast }) {
  return (
    <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
      <time dateTime={p.date} className="text-muted">
        {day(p.date)}
      </time>
      <a href={watchUrl(p.id)} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-head font-bold no-underline hover:underline">
        <span>Watch on YouTube</span> <ArrowUpRight size={16} aria-hidden />
      </a>
    </p>
  );
}

/** An episode in the grid. A wide one takes a whole row. */
function Episode({ podcast: p, wide }: { podcast: Podcast; wide: boolean }) {
  return (
    <article className={`card ${wide ? "md:col-span-2 lg:col-span-3 lg:grid lg:grid-cols-[1.6fr_1fr]" : ""}`}>
      <YouTube
        id={p.id}
        title={p.title}
        length={p.length}
        thumb={p.picture ?? (wide ? `https://i.ytimg.com/vi/${p.id}/maxresdefault.jpg` : undefined)}
        className={`aspect-video ${wide ? "lg:self-start" : ""} ${p.picture ? "[&_img]:object-[50%_18%]" : ""}`}
      />
      <div className={`flex flex-1 flex-col p-6 ${wide ? "lg:p-7" : ""}`}>
        <ShowName podcast={p} />
        <h3 className={`mt-1.5 ${wide ? "text-2xl" : "text-xl"}`}>{p.title}</h3>
        <p className="mb-5 mt-2.5 text-[0.98rem] text-muted">{p.summary}</p>
        <div className="mt-auto grid gap-4">
          <Moments podcast={p} />
          <div className="border-t border-line pt-4">
            <OnYouTube podcast={p} />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function PodcastsPage() {
  const [latest, ...earlier] = PODCASTS;
  // Three to a row; one left over is shown wide at the top instead of alone at the bottom.
  const leadWide = earlier.length % 3 === 1;
  return (
    <>
      <section className="relative overflow-hidden bg-night pb-40 pt-10 text-white">
        <div className="wrap">
          <Crumbs items={[{ label: "Podcasts" }]} light />
          <div className="grid items-center gap-8 md:grid-cols-[1.1fr_1fr]">
            <div className="rise">
              <Eyebrow light>In conversation</Eyebrow>
              <h1 className="mb-5 !text-white" style={{ fontSize: "clamp(2.4rem, 5vw, 3.8rem)" }}>
                Podcasts with Samarthguru
              </h1>
              <p className="max-w-xl text-lg text-white/90">
                Hosts ask Samarthguru Siddharth Aulia about meditation, Osho, enlightenment and everyday life. The conversations are in Hindi.
              </p>
            </div>
            <div className="relative mx-auto aspect-square w-full max-w-[340px] md:max-w-[440px]">
              <SunWave />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PHOTOS.guruSmiling}
                alt="Samarthguru Siddharth Aulia speaking into a microphone"
                className="absolute inset-[14%] h-[72%] w-[72%] rounded-full object-cover object-[46%_50%]"
              />
            </div>
          </div>
        </div>
      </section>

      <Section className="!pt-0">
        <article className="card relative z-10 -mt-24 xl:grid xl:grid-cols-[1.6fr_1fr]">
          <YouTube
            id={latest.id}
            title={latest.title}
            length={latest.length}
            thumb={latest.picture ?? `https://i.ytimg.com/vi/${latest.id}/maxresdefault.jpg`}
            className="aspect-video xl:aspect-auto xl:min-h-full"
          />
          <div className="flex flex-col p-6 lg:p-8">
            <Eyebrow>Latest conversation</Eyebrow>
            <ShowName podcast={latest} />
            <h2 className="mt-1.5 text-2xl lg:text-[1.75rem]">{latest.title}</h2>
            <p className="mb-6 mt-3 text-muted">{latest.summary}</p>
            <div className="mt-auto grid gap-4">
              <Moments podcast={latest} />
              <div className="border-t border-line pt-4">
                <OnYouTube podcast={latest} />
              </div>
            </div>
          </div>
        </article>

        <div className="mt-20">
          <SectionHead title="More conversations" />
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {earlier.map((p, i) => (
              <Episode key={p.id} podcast={p} wide={leadWide && i === 0} />
            ))}
          </div>
        </div>
      </Section>

      <Band image={PHOTOS.groupSitting}>
        <Eyebrow light>Your turn</Eyebrow>
        <h2 className="h2 mb-4">From listening to practice</h2>
        <p className="mb-8 max-w-xl text-lg text-white/90">
          Try for yourself what these conversations are about. Siddharth Dhyan Yoga is the first step, at the ashram or online.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/siddharth-dhyan-yoga/" className="btn btn-sun">
            Begin with Dhyan Yoga <ArrowRight size={18} />
          </Link>
          <a href={waLink()} target="_blank" rel="noopener" className="btn btn-ghost-light">
            <WhatsappIcon /> Ask us on WhatsApp
          </a>
        </div>
      </Band>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(structured)} />
    </>
  );
}
