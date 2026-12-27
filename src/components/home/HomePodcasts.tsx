import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHead } from "@/components/ui";
import YouTube from "@/components/YouTube";
import { podcastDay, PODCASTS } from "@/lib/podcasts";

/** The three latest podcasts, built like the seekers' stories and the blog on the home page. */
export default function HomePodcasts() {
  return (
    <section className="section bg-cream">
      <div className="wrap">
        <SectionHead
          eyebrow="In conversation"
          title="Podcasts with Samarthguru"
          lead="Hosts ask Samarthguru Siddharth Aulia about meditation, Osho, enlightenment and everyday life. The conversations are in Hindi."
          action={
            <Link href="/podcasts/" className="btn btn-ghost">
              All podcasts <ArrowRight size={18} />
            </Link>
          }
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PODCASTS.slice(0, 3).map((p, i) => (
            <article key={p.id} className={`card ${i === 2 ? "sm:max-lg:hidden" : ""}`}>
              <YouTube id={p.id} title={p.title} thumb={p.picture} className="aspect-video" />
              <div className="flex flex-1 flex-col gap-2 p-5">
                <span className="text-xs font-bold uppercase tracking-widest text-forest">{podcastDay(p.date)}</span>
                <h3 className="flex-1 text-lg">{p.title}</h3>
                <p className="text-[0.92rem] text-muted">{p.show}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
