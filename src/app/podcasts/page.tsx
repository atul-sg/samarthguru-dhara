import type { Metadata } from "next";
import { ArrowUpRight, Clock } from "lucide-react";
import { SITE_URL, ldJson, pageMeta } from "@/lib/seo";
import { CtaStrip, PageHead, Section, SectionHead } from "@/components/ui";
import YouTube from "@/components/YouTube";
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
      thumbnailUrl: p.picture ? SITE_URL + p.picture : `https://i.ytimg.com/vi/${p.id}/hqdefault.jpg`,
      uploadDate: `${p.date}T00:00:00+05:30`,
      duration: `PT${seconds(p.length)}S`,
      embedUrl: `https://www.youtube.com/embed/${p.id}`,
    },
  })),
};

/** Show, title, summary and moments of an episode; the video stands beside or above it. */
function Details({ podcast: p, large = false }: { podcast: Podcast; large?: boolean }) {
  const Title = large ? "h2" : "h3";
  return (
    <>
      <p className="flex flex-wrap gap-x-2 font-head text-sm font-bold text-forest">
        <span>{p.show}</span>
        {p.episode && <span className="font-medium text-muted">{p.episode}</span>}
      </p>
      <Title className={large ? "h2 mt-2" : "mt-1.5 text-xl"}>{p.title}</Title>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        <time dateTime={p.date}>{day(p.date)}</time>
        <span className="inline-flex items-center gap-1.5">
          <Clock size={14} aria-hidden /> <span>{p.length}</span>
        </span>
      </p>
      <p className={`mt-3 text-muted ${large ? "text-[1.08rem]" : ""}`}>{p.summary}</p>
      {p.moments && (
        <ul className="mt-4 divide-y divide-line border-y border-line text-[0.95rem]">
          {p.moments.map(([time, about]) => (
            <li key={time}>
              <a href={watchUrl(p.id, time)} target="_blank" rel="noopener" className="flex gap-3 py-2 text-ink no-underline hover:text-forest">
                <span className="w-14 shrink-0 font-semibold tabular-nums text-forest">{time}</span>
                <span>{about}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <a href={watchUrl(p.id)} target="_blank" rel="noopener" className="inline-flex items-center gap-1 pt-5 font-head text-sm font-bold">
        <span>Watch on YouTube</span> <ArrowUpRight size={16} aria-hidden />
      </a>
    </>
  );
}

export default function PodcastsPage() {
  const [latest, ...earlier] = PODCASTS;
  return (
    <>
      <PageHead
        crumbs={[{ label: "Podcasts" }]}
        eyebrow="In conversation"
        title="Podcasts with Samarthguru"
        lead="Hosts ask Samarthguru Siddharth Aulia about meditation, Osho, enlightenment and everyday life. The conversations are in Hindi."
      />
      <Section>
        <div className="grid items-center gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
          <YouTube id={latest.id} title={latest.title} thumb={`https://i.ytimg.com/vi/${latest.id}/maxresdefault.jpg`} />
          <div className="flex flex-col">
            <Details podcast={latest} large />
          </div>
        </div>
      </Section>
      <Section tone="cream">
        <SectionHead title="More conversations" />
        <div className="grid gap-7">
          {earlier.map((p) => (
            <article key={p.id} className="card md:grid md:grid-cols-[1fr_1.15fr] md:items-start">
              <YouTube id={p.id} title={p.title} thumb={p.picture} className="aspect-video md:m-5 md:rounded-sm" />
              <div className="flex flex-col p-6 md:pl-3">
                <Details podcast={p} />
              </div>
            </article>
          ))}
        </div>
        <CtaStrip ask="Ask a question on WhatsApp" registerHref="/siddharth-dhyan-yoga/" registerLabel="Begin with Dhyan Yoga" />
      </Section>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(structured)} />
    </>
  );
}
