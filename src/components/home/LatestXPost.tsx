import { ArrowUpRight } from "lucide-react";
import { XIcon } from "@/components/SocialIcons";
import { X_HANDLE, type XPost } from "@/lib/x-post";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** A compact card for Samarthguru's latest X post; the whole card opens the post on X. */
export default function LatestXPost({ post }: { post: XPost }) {
  const lines = post.text.split("\n").map((l) => l.trim()).filter(Boolean);
  // A short first line (often "Title:") reads as the card's heading.
  const head = lines.length > 1 && lines[0].length <= 90 ? lines[0].replace(/[:：]\s*$/, "") : null;
  const body = (head ? lines.slice(1) : lines).join("\n");

  return (
    <a
      href={post.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Read Samarthguru's latest post on X, ${fmtDate(post.date)}`}
      className="group mt-8 flex max-w-xl gap-4 rounded-[22px] bg-white/90 p-3 pr-5 text-ink no-underline shadow-soft ring-1 ring-black/5 transition duration-300 hover:-translate-y-0.5 hover:bg-white sm:p-4 sm:pr-6"
    >
      {post.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`${post.image.url}?name=small`}
          alt=""
          loading="lazy"
          className="h-28 w-24 shrink-0 rounded-[14px] object-cover object-top sm:h-36 sm:w-32"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-forest sm:tracking-[0.14em]">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-ink text-white">
            <XIcon width={11} height={11} />
          </span>
          <span className="sm:hidden">Latest on X</span>
          <span className="hidden sm:inline">Latest from Samarthguru</span>
        </div>
        {head && <p className="mt-2 line-clamp-2 font-head text-[1.02rem] font-bold leading-snug text-night">{head}</p>}
        <p className={`mt-1.5 whitespace-pre-line text-[0.9rem] leading-relaxed text-ink/75 ${head ? "line-clamp-3" : "line-clamp-5"}`}>
          {body}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3 text-xs text-muted">
          <span className="truncate">
            <span className="hidden sm:inline">@{X_HANDLE} · </span>
            <time dateTime={post.date}>{fmtDate(post.date)}</time>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-head text-sm font-bold text-forest">
            Read on X <ArrowUpRight size={15} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </a>
  );
}
