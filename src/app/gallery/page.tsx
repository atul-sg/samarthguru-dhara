import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { CtaStrip, PageHead, Section, SectionHead } from "@/components/ui";
import YouTube from "@/components/YouTube";
import { GALLERY_PHOTOS, STORY_VIDEOS } from "@/lib/content";

export const metadata: Metadata = pageMeta("/gallery/");

export default function GalleryPage() {
  return (
    <>
      <PageHead
        crumbs={[{ label: "Gallery" }]}
        eyebrow="In pictures"
        title="Gallery"
        lead="The Dhams, the halls, the gardens and the seekers who fill them — and seekers' own stories, in their own words."
      />
      <Section>
        <SectionHead eyebrow="Ashrams & programs" title="Moments from the path" />
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
          {GALLERY_PHOTOS.map(([src, caption]) => (
            <figure key={src} className="mb-5 break-inside-avoid overflow-hidden rounded-lg bg-white shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={caption} loading="lazy" className="w-full object-cover transition duration-500 hover:scale-[1.03]" />
              <figcaption className="px-4 py-3 text-sm text-muted">{caption}</figcaption>
            </figure>
          ))}
        </div>
      </Section>
      <Section tone="cream" id="stories">
        <SectionHead eyebrow="Seekers' stories" title="In their own words" />
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {STORY_VIDEOS.map(([id, title]) => (
            <div key={id}>
              <YouTube id={id} title={title} />
              <p className="mt-2 font-head font-bold">{title}</p>
              <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener" className="text-sm">
                Watch on YouTube
              </a>
            </div>
          ))}
        </div>
        <CtaStrip ask="Plan a visit on WhatsApp" askText="Namaste, I would like to plan a visit to the ashram." />
      </Section>
    </>
  );
}
