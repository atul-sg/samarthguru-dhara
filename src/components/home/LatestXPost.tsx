import { ArrowUpRight, Link2 } from "lucide-react";
import { XIcon } from "@/components/SocialIcons";
import { X_HANDLE, type XPost } from "@/lib/x-post";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

const ratio = (w: number, h: number) => `${Math.max(w, 1)} / ${Math.max(h, 1)}`;
const MEDIA_MAX_H = 340;

/**
 * A compact card for Samarthguru's latest X post: the words, its picture or video, and its link.
 * The text and picture open the post on X; the video plays in place.
 */
export default function LatestXPost({ post }: { post: XPost }) {
  const { video, image, link } = post;

  return (
    <article className="mt-8 w-full min-w-0 max-w-xl rounded-[22px] bg-white/90 p-4 text-ink shadow-soft ring-1 ring-black/5 sm:p-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-forest sm:tracking-[0.14em]">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-ink text-white">
            <XIcon width={11} height={11} />
          </span>
          <span className="sm:hidden">Latest on X</span>
          <span className="hidden sm:inline">Latest from Samarthguru</span>
        </div>
        <time dateTime={post.date} className="shrink-0 text-xs text-muted">
          {fmtDate(post.date)}
        </time>
      </header>

      {post.text && (
        <a href={post.url} target="_blank" rel="noopener noreferrer" className="mt-3 block text-ink no-underline">
          <p className="line-clamp-6 whitespace-pre-line text-[0.95rem] leading-relaxed text-ink/85">{post.text}</p>
        </a>
      )}

      {video && (
        // Keeps the video's own shape; a tall (phone) video is narrowed so it stays under the cap.
        <div
          className="mx-auto mt-4 w-full overflow-hidden rounded-[14px] bg-black"
          style={{ aspectRatio: ratio(video.width, video.height), maxWidth: `${Math.round((MEDIA_MAX_H * video.width) / Math.max(video.height, 1))}px` }}
        >
          {video.gif ? (
            <video src={video.src} poster={video.poster} autoPlay muted loop playsInline className="h-full w-full object-contain" />
          ) : (
            <video src={video.src} poster={video.poster} controls playsInline preload="none" className="h-full w-full object-contain">
              <a href={post.url}>Watch the video on X</a>
            </video>
          )}
        </div>
      )}

      {image && (
        <a href={post.url} target="_blank" rel="noopener noreferrer" className="mt-4 block overflow-hidden rounded-[14px] bg-mist">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${image.url}?name=medium`}
            alt=""
            loading="lazy"
            style={{ aspectRatio: ratio(image.width, image.height), maxHeight: 300 }}
            className="w-full object-cover object-top transition duration-300 hover:scale-[1.02]"
          />
        </a>
      )}

      {link && (
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center gap-3 rounded-[14px] border border-line bg-cream-soft p-2.5 pr-4 text-ink no-underline transition hover:border-forest/40"
        >
          {link.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={link.image} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-[10px] object-cover" />
          ) : (
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-white text-forest">
              <Link2 size={18} />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate font-head text-sm font-bold text-night">{link.title || link.host}</span>
            <span className="block truncate text-xs text-muted">{link.title ? link.host : link.url.replace(/^https?:\/\//, "")}</span>
          </span>
          <ArrowUpRight size={16} className="shrink-0 text-forest" />
        </a>
      )}

      <footer className="mt-4 flex items-center justify-between gap-3 text-xs text-muted">
        <span className="truncate">@{X_HANDLE}</span>
        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Read Samarthguru's latest post on X, ${fmtDate(post.date)}`}
          className="group inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-head text-sm font-bold text-forest no-underline"
        >
          Read on X <ArrowUpRight size={15} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </footer>
    </article>
  );
}
