/**
 * One video discourse, from the second that an answer of the WhatsApp bot refers to (src/lib/whatsapp-bot.ts): the same player
 * as in the Ask Samarthguru chat, so our own copy (R2) with its subtitles, or YouTube's player for the few without one.
 * Not for search engines: the videos have their own page (/samarthguru-video-discourses/).
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import YouTube from "@/components/YouTube";
import { clock, LANGUAGE_CODES, playFrom, videoUrl } from "@/lib/assistant";
import { videoTitle } from "@/lib/video-search";
import { YoutubeIcon } from "@/components/SocialIcons";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string | string[]; lang?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const title = await videoTitle(id);
  if (!title) return {};
  const picture = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  return { title, description: "Samarthguru Siddharth Aulia", robots: { index: false, follow: true }, openGraph: { title, description: "Samarthguru Siddharth Aulia", type: "video.other", images: [picture] } };
}

export default async function WatchPage({ params, searchParams }: Props) {
  const [{ id }, { t, lang }] = await Promise.all([params, searchParams]);
  const title = await videoTitle(id);
  if (!title) notFound();
  const start = /^\d{1,5}$/.test(String(t)) ? Number(t) : 0;
  const language = LANGUAGE_CODES.find((code) => code === lang) ?? "hi";
  return (
    <section className="bg-night py-8 text-white sm:py-12">
      <div className="wrap max-w-4xl">
        <YouTube id={id} title={title} copy start={start} chatLanguage={language} className="aspect-video rounded-lg" />
        <h1 data-no-localize className="mt-5 !text-white" style={{ fontSize: "clamp(1.25rem, 3vw, 1.8rem)" }}>
          {title}
        </h1>
        {playFrom(start) > 0 && <p className="mt-2 text-white/80">Plays from {clock(playFrom(start))}, where he speaks about your question.</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/samarthguru-video-discourses/" className="btn btn-ghost-light btn-sm">
            More video discourses <ArrowRight size={18} aria-hidden />
          </Link>
          <a href={videoUrl({ id, start })} target="_blank" rel="noopener" className="btn btn-ghost-light btn-sm">
            <YoutubeIcon className="h-[18px] w-[18px]" /> Watch on YouTube
          </a>
        </div>
      </div>
    </section>
  );
}
