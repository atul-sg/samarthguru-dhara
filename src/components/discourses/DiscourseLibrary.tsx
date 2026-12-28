"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Search, X } from "lucide-react";
import type { Discourse, Discourses } from "@/lib/discourses";
import { YoutubeIcon } from "@/components/SocialIcons";
import YouTube from "@/components/YouTube";
import { watchUrl } from "@/lib/podcasts";
import { useLocalize } from "@/i18n/client";

type Choice = { lang: "" | "hi" | "en"; list: "" | "new"; group: string; topic: string; q: string };
const ALL: Choice = { lang: "", list: "", group: "", topic: "", q: "" };

/** The language spoken in the videos. */
const LANGUAGES = [
  ["", "All videos"],
  ["hi", "Hindi videos"],
  ["en", "English videos"],
] as const;

const query = (c: Choice, offset = 0) => {
  const p = new URLSearchParams();
  for (const [name, value] of Object.entries(c)) if (value) p.set(name, value);
  if (offset) p.set("offset", String(offset));
  return p.size ? `?${p}` : "";
};

/** "2026-09-09T20:00:00Z" → "10 Sep 2026", the day in India */
const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).replace("Sept", "Sep");

const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={on}
    className={`cursor-pointer rounded-full border px-4 py-2 font-head text-sm font-semibold transition ${
      on ? "border-forest bg-forest text-white" : "border-forest/25 bg-white text-forest hover:border-forest"
    }`}
  >
    {children}
  </button>
);

function Card({ video: v, onPlay }: { video: Discourse; onPlay: () => void }) {
  return (
    <article className="card">
      <button type="button" onClick={onPlay} className="group flex flex-1 cursor-pointer flex-col text-left">
        <span className="relative block aspect-video w-full overflow-hidden bg-ink">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          <span className="absolute bottom-3 left-3 grid h-11 w-11 place-items-center rounded-full bg-sun text-ink shadow-lg transition group-hover:scale-110">
            <Play size={18} fill="currentColor" aria-hidden />
          </span>
        </span>
        <span className="flex flex-1 flex-col gap-2 p-5 pb-4">
          <span data-no-localize className="line-clamp-3 flex-1 font-head text-[1.05rem] font-bold leading-snug text-ink group-hover:text-forest">
            {v.title}
          </span>
          <span className="flex flex-wrap gap-x-3 text-sm text-muted">
            <span>{`${v.views.toLocaleString("en-IN")} views`}</span>
            <time dateTime={v.publishedAt}>{day(v.publishedAt)}</time>
          </span>
        </span>
      </button>
      <p className="mx-5 border-t border-line py-3 text-sm">
        <a href={watchUrl(v.id)} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 font-head font-bold no-underline hover:underline">
          <YoutubeIcon className="h-[18px] w-[18px] text-[#E62117]" /> <span>Watch on YouTube</span>
        </a>
      </p>
    </article>
  );
}

/** The chosen video over the page. Closing it stops the video. */
function Player({ video: v, onClose }: { video: Discourse; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!box.current?.open) box.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={box}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-label={v.title}
      className="m-auto w-[min(1100px,calc(100vw-1.5rem),calc((100dvh-11rem)*16/9))] max-w-none overflow-hidden rounded-lg bg-night p-0 text-white backdrop:bg-black/80"
    >
      <YouTube id={v.id} title={v.title} copy={v.copy} autoPlay className="aspect-video" />
      <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
        <div className="min-w-0">
          <p data-no-localize className="line-clamp-2 font-head font-bold leading-snug">
            {v.title}
          </p>
          {/* Going to YouTube closes the video here, so the two do not play at once. */}
          <a href={watchUrl(v.id)} target="_blank" rel="noopener" onClick={() => box.current?.close()} className="btn btn-ghost-light btn-sm mt-3">
            <YoutubeIcon className="h-[18px] w-[18px]" /> Watch on YouTube
          </a>
        </div>
        <button type="button" onClick={() => box.current?.close()} aria-label="Close" className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15 transition hover:bg-white/25">
          <X size={20} aria-hidden />
        </button>
      </div>
    </dialog>
  );
}

/**
 * All the discourses, with the members' app's lists, topics and search. The choice is kept in the address, so it can be shared.
 * `featured` is shown above the list, so the opening list leaves it out.
 */
export default function DiscourseLibrary({ first, featured, channel }: { first: Discourses | null; featured?: string; channel: string }) {
  const L = useLocalize();
  const [choice, setChoice] = useState(ALL);
  const [found, setFound] = useState(first);
  const [state, setState] = useState<"" | "loading" | "failed">("");
  const [typed, setTyped] = useState("");
  const [playing, setPlaying] = useState<Discourse | null>(null);
  const asked = useRef<AbortController>(undefined);

  /** Reads a list, or with `after` the videos that follow the ones shown. */
  const read = useCallback(async (c: Choice, after?: Discourses) => {
    asked.current?.abort();
    const mine = (asked.current = new AbortController());
    setState("loading");
    try {
      const res = await fetch(`/api/video-discourses/${query(c, after?.videos.length)}`, { signal: mine.signal });
      if (!res.ok) throw new Error(String(res.status));
      const next = (await res.json()) as Discourses;
      if (mine.signal.aborted) return;
      // A video can move down the list between two readings.
      const have = new Set(after?.videos.map((v) => v.id));
      setFound(after ? { ...next, videos: [...after.videos, ...next.videos.filter((v) => !have.has(v.id))] } : next);
      setState("");
    } catch {
      if (!mine.signal.aborted) setState("failed");
    }
  }, []);

  const choose = (change: Partial<Choice>) => {
    const next = { ...choice, ...change };
    setChoice(next);
    setTyped(next.q);
    window.history.replaceState(null, "", window.location.pathname + query(next));
    void read(next);
  };

  // A shared address names a choice; and when the server could not read the list, the browser tries again.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const lang = p.get("lang");
    const c: Choice = { lang: lang === "hi" || lang === "en" ? lang : "", list: p.get("list") === "new" ? "new" : "", group: p.get("group") ?? "", topic: p.get("topic") ?? "", q: (p.get("q") ?? "").slice(0, 80) };
    if (query(c)) {
      setChoice(c);
      setTyped(c.q);
    }
    if (query(c) || !first) void read(c);
    return () => asked.current?.abort();
  }, [first, read]);

  const opening = !query(choice);
  const videos = (found?.videos ?? []).filter((v) => !opening || v.id !== featured);
  const category = found?.categories.find((c) => c.id === choice.group);

  return L(
    <div>
      <div role="group" aria-label="Language of the videos" className="flex gap-1 sm:gap-2">
        {LANGUAGES.map(([lang, label]) => (
          <button
            key={lang}
            type="button"
            aria-pressed={choice.lang === lang}
            onClick={() => choose({ lang, topic: "" })}
            className={`flex-1 cursor-pointer rounded-t-lg px-2 py-3.5 font-head text-[0.95rem] font-bold transition sm:flex-none sm:px-7 sm:text-lg ${
              choice.lang === lang ? "bg-forest text-white" : "bg-white/70 text-forest hover:bg-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mb-8 grid gap-5 rounded-b-lg border-t-4 border-forest bg-white p-5 shadow-soft sm:p-6">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <form
            role="search"
            className="relative"
            onSubmit={(e) => {
              e.preventDefault();
              choose({ q: typed.trim() });
            }}
          >
            <Search size={18} aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              className="input !pl-10 !pr-28"
              value={typed}
              maxLength={80}
              onChange={(e) => {
                setTyped(e.target.value);
                if (!e.target.value && choice.q) choose({ q: "" });
              }}
              placeholder="Search videos"
              aria-label="Search videos"
            />
            <button type="submit" className="btn btn-leaf btn-sm absolute right-1.5 top-1/2 -translate-y-1/2">
              Search
            </button>
          </form>
          <div className="flex gap-2">
            <Chip on={!choice.list} onClick={() => choose({ list: "" })}>
              Most watched
            </Chip>
            <Chip on={choice.list === "new"} onClick={() => choose({ list: "new" })}>
              Newest
            </Chip>
          </div>
        </div>
        {found && (
          <div role="group" aria-label="Topics" className="grid gap-3 border-t border-line pt-5">
            <div className="flex flex-wrap gap-2">
              <Chip on={!choice.group} onClick={() => choose({ group: "", topic: "" })}>
                All topics
              </Chip>
              {found.categories.map((c) => (
                <Chip key={c.id} on={c.id === choice.group} onClick={() => choose({ group: c.id, topic: "" })}>
                  {c.label}
                </Chip>
              ))}
            </div>
            {category && (
              <div className="flex flex-wrap gap-2 rounded-lg bg-cream-soft p-3">
                {category.topics
                  .filter((x) => x.count)
                  .map((x) => (
                    <button
                      key={x.id}
                      type="button"
                      aria-pressed={x.id === choice.topic}
                      onClick={() => choose({ topic: x.id === choice.topic ? "" : x.id })}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm transition ${x.id === choice.topic ? "bg-sun font-semibold text-ink" : "bg-white text-ink hover:bg-sun-soft"}`}
                    >
                      <span>{x.label}</span> <span className="tabular-nums text-muted">{x.count}</span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div aria-live="polite">
        {found && state !== "failed" && (
          <p className="mb-5 font-semibold text-forest">{found.total === 1 ? "1 video" : `${found.total.toLocaleString("en-IN")} videos`}</p>
        )}
        {!state && found?.total === 0 && <p>No videos match your search.</p>}
        {state === "failed" && (
          <p className="mb-6 rounded-lg bg-white p-6 shadow-soft">
            <span>The videos could not be loaded just now. Please try again in a few minutes.</span>{" "}
            <a href={channel} target="_blank" rel="noopener">
              Watch on YouTube
            </a>
          </p>
        )}
      </div>

      <div aria-busy={state === "loading"} className={`grid gap-7 transition sm:grid-cols-2 lg:grid-cols-3 ${state === "loading" ? "opacity-60" : ""}`}>
        {videos.map((v) => (
          <Card key={v.id} video={v} onPlay={() => setPlaying(v)} />
        ))}
      </div>

      {found && found.videos.length < found.total && (
        <div className="mt-10 text-center">
          <button type="button" disabled={state === "loading"} onClick={() => void read(choice, found)} className="btn btn-ghost">
            Show more
          </button>
        </div>
      )}
      {playing && <Player key={playing.id} video={playing} onClose={() => setPlaying(null)} />}
    </div>,
  );
}
