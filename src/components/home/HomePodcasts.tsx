import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Eyebrow } from "@/components/ui";
import YouTube from "@/components/YouTube";
import SunPhoto from "@/components/podcasts/SunPhoto";
import { PODCASTS } from "@/lib/podcasts";

/** The three latest podcasts, with the header of the podcast page in small. */
export default function HomePodcasts() {
  return (
    <section className="section bg-cream">
      <div className="wrap">
        <div className="rounded-[22px] bg-night px-6 pb-8 pt-8 text-white sm:px-10 sm:pb-10">
          <div className="grid items-center gap-6 md:grid-cols-[1.5fr_1fr]">
            <div>
              <Eyebrow light>In conversation</Eyebrow>
              <h2 className="h2 mb-4 !text-white">Podcasts with Samarthguru</h2>
              <p className="mb-7 max-w-xl text-lg text-white/90">
                Hosts ask Samarthguru Siddharth Aulia about meditation, Osho, enlightenment and everyday life. The conversations are in Hindi.
              </p>
              <Link href="/podcasts/" className="btn btn-sun">
                All podcasts <ArrowRight size={18} />
              </Link>
            </div>
            <SunPhoto className="mx-auto max-w-[260px] md:max-w-[300px]" />
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {PODCASTS.slice(0, 3).map((p) => (
              <article key={p.id} className="card">
                <YouTube id={p.id} title={p.title} length={p.length} thumb={p.picture} className="aspect-video" />
                <div className="p-5">
                  <p className="font-head text-sm font-bold text-forest">{p.show}</p>
                  <h3 className="mt-1 text-lg">{p.title}</h3>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
