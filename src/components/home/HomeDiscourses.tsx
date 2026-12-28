import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHead } from "@/components/ui";
import YouTube from "@/components/YouTube";
import { YoutubeIcon } from "@/components/SocialIcons";
import { getDiscourses } from "@/lib/discourses";
import { watchUrl } from "@/lib/podcasts";

/** The three most watched video discourses, built like the podcasts below them (owner, 2026-12-28). Left out when the members' app does not answer. */
export default async function HomeDiscourses() {
  const videos = (await getDiscourses())?.videos.slice(0, 3);
  if (!videos?.length) return null;
  return (
    <section className="section bg-mist">
      <div className="wrap">
        <SectionHead
          eyebrow="Watch and listen"
          title="Samarthguru Video Discourses"
          lead="Samarthguru Siddharth Aulia talks about meditation, Samadhi, Kundalini, the mind and happiness, relationships, karma, life after death, and the words of the saints and the Upanishads."
          action={
            <Link href="/samarthguru-video-discourses/" className="btn btn-ghost">
              All videos <ArrowRight size={18} />
            </Link>
          }
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v, i) => (
            <article key={v.id} className={`card ${i === 2 ? "sm:max-lg:hidden" : ""}`}>
              <YouTube id={v.id} title={v.title} copy={v.copy} className="aspect-video" />
              <div className="flex flex-1 flex-col gap-2 p-5">
                <span className="text-xs font-bold uppercase tracking-widest text-forest">{`${v.views.toLocaleString("en-IN")} views`}</span>
                <h3 data-no-localize className="line-clamp-3 text-lg">
                  {v.title}
                </h3>
                <a href={watchUrl(v.id)} target="_blank" rel="noopener" className="mt-auto inline-flex items-center gap-1.5 pt-1 font-head text-sm font-bold no-underline hover:underline">
                  <YoutubeIcon className="h-[18px] w-[18px] text-[#E62117]" /> <span>Watch on YouTube</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
