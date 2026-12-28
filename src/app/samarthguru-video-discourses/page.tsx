import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ldJson, pageMeta } from "@/lib/seo";
import { Band, Crumbs, Eyebrow, Section } from "@/components/ui";
import YouTube from "@/components/YouTube";
import DiscourseLibrary from "@/components/discourses/DiscourseLibrary";
import { WhatsappIcon, YoutubeIcon } from "@/components/SocialIcons";
import { getDiscourses, type Discourse } from "@/lib/discourses";
import { watchUrl } from "@/lib/podcasts";
import { PHOTOS, YOUTUBE_CHANNEL, waLink } from "@/lib/site";

export const revalidate = 900;
export const metadata: Metadata = pageMeta("/samarthguru-video-discourses/");

const structured = (videos: Discourse[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: videos.map((v, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "VideoObject",
      name: v.title,
      description: v.title,
      thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
      uploadDate: v.publishedAt,
      embedUrl: `https://www.youtube.com/embed/${v.id}`,
    },
  })),
});

export default async function VideoDiscoursesPage() {
  const first = await getDiscourses();
  const top = first?.videos[0];
  return (
    <>
      <section className="bg-night pb-16 pt-10 text-white">
        <div className="wrap">
          <Crumbs items={[{ label: "Video discourses" }]} light />
          <div className={top ? "grid items-center gap-10 lg:grid-cols-[1fr_1.15fr]" : ""}>
            <div className="rise">
              <Eyebrow light>Watch and listen</Eyebrow>
              <h1 className="mb-5 !text-white" style={{ fontSize: "clamp(2.3rem, 4.6vw, 3.5rem)" }}>
                Samarthguru Video Discourses
              </h1>
              <p className="mb-7 max-w-xl text-lg text-white/90">
                Samarthguru Siddharth Aulia speaks about meditation, Samadhi, karma, relationships and the words of the saints. Choose a topic or search for your question.
              </p>
              <a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener" className="btn btn-ghost-light">
                Subscribe on YouTube <ArrowUpRight size={18} aria-hidden />
              </a>
            </div>
            {top && (
              <div>
                <YouTube id={top.id} title={top.title} copy={top.copy} className="aspect-video rounded-lg shadow-soft" />
                <p className="mt-4 text-sm font-bold uppercase tracking-widest text-sun">Most watched</p>
                <p data-no-localize className="mt-1 font-head text-lg font-bold leading-snug">
                  {top.title}
                </p>
                <a href={watchUrl(top.id)} target="_blank" rel="noopener" className="btn btn-ghost-light btn-sm mt-4">
                  <YoutubeIcon className="h-[18px] w-[18px]" /> Watch on YouTube
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      <Section>
        <DiscourseLibrary first={first} featured={top?.id} channel={YOUTUBE_CHANNEL} />
      </Section>

      <Band image={PHOTOS.lakeMeditation}>
        <Eyebrow light>Your turn</Eyebrow>
        <h2 className="h2 mb-4">From listening to practice</h2>
        <p className="mb-8 max-w-xl text-lg text-white/90">
          Try for yourself what these discourses are about. Siddharth Dhyan Yoga is the first step, at the ashram or online.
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
      {first && <script type="application/ld+json" data-no-localize dangerouslySetInnerHTML={ldJson(structured(first.videos))} />}
    </>
  );
}
