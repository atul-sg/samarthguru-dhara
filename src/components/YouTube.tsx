"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { useLocalize } from "@/i18n/client";
import { playFrom } from "@/lib/assistant";
import { MEMBER_LOGIN_URL } from "@/lib/site";
import { addSubtitles, type Subtitles, type SubtitleState } from "@/lib/video-subtitles";

/**
 * The seekers' stories, and Zee News's film about Sahaj Yoga (with their permission: owner, 2026-12-26), that we keep in our own storage (Cloudflare R2, folder seeker_stories), so that they play without YouTube's ads.
 * The storage is private; the members app hands out a link to these files only (its app/api/stories/[id]/route.ts has the same list).
 */
const OWN_COPIES = new Set(["WNwVdZ3Y8rQ", "dNIdV7OLcic", "OmLW8_Pq9CQ", "oy0LeILCXdw", "iSaGq1zYYJk"]);
const ownCopy = (id: string) => `${MEMBER_LOGIN_URL}api/stories/${id}`;
const discourseCopy = (id: string) => `${MEMBER_LOGIN_URL}api/website/videos/${id}`;

/** Shows a thumbnail first and only loads the video when it is clicked: our own copy if there is one, otherwise (or if it fails) YouTube's player. */
export default function YouTube({
  id,
  title,
  thumb,
  caption,
  length,
  copy = false,
  autoPlay = false,
  start = 0,
  chatLanguage,
  className = "aspect-video rounded-lg shadow-soft",
}: {
  id: string;
  title: string;
  thumb?: string;
  caption?: string;
  /** Running time, e.g. "58:22". With it the play button moves to the corner, so it does not cover the faces in the picture. */
  length?: string;
  /** One of Samarthguru's discourses that the members app keeps in our own storage (src/lib/discourses.ts). */
  copy?: boolean;
  /** Plays at once, without the thumbnail: for a video opened by a click elsewhere. */
  autoPlay?: boolean;
  /** Plays from about this second. */
  start?: number;
  /** In the Ask Samarthguru chat: the language its subtitles start in. They follow it when it changes. */
  chatLanguage?: string;
  className?: string;
}) {
  const L = useLocalize();
  const [play, setPlay] = useState(autoPlay);
  const [own, setOwn] = useState(copy || OWN_COPIES.has(id));
  const player = useRef<HTMLVideoElement>(null);
  const [subtitles, setSubtitles] = useState<SubtitleState | null>(null);
  const control = useRef<Subtitles | null>(null);
  const chat = chatLanguage !== undefined;
  useEffect(() => {
    if (!play || !own || !player.current) return;
    const mine = (control.current = addSubtitles(player.current, id, setSubtitles, chat));
    return () => {
      mine.stop();
      control.current = null;
      setSubtitles(null);
    };
  }, [play, own, id, chat]);
  useEffect(() => {
    if (chatLanguage) control.current?.pick(chatLanguage);
  }, [play, own, id, chatLanguage]);
  const from = playFrom(start);
  const img = thumb || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  const picture = (
    <div className={`relative overflow-hidden bg-ink ${className} ${subtitles ? "!rounded-b-none" : ""}`}>
      {play && own ? (
        <video
          ref={player}
          className="absolute inset-0 h-full w-full bg-black object-contain"
          src={copy ? discourseCopy(id) : ownCopy(id)}
          title={title}
          controls
          autoPlay
          playsInline
          onLoadedMetadata={(e) => {
            if (from) e.currentTarget.currentTime = from;
          }}
          onError={() => setOwn(false)}
        />
      ) : play ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1${from ? `&start=${from}` : ""}${chatLanguage ? `&cc_load_policy=1&cc_lang_pref=${chatLanguage}` : ""}`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlay(true)} className="group absolute inset-0 cursor-pointer" aria-label={`Play: ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <span
            className={`absolute grid place-items-center rounded-full shadow-lg transition group-hover:scale-110 ${
              length ? "bottom-4 left-4 h-12 w-12 bg-sun text-ink" : "left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 bg-light/95 text-[#2d7a47]"
            }`}
          >
            <Play size={length ? 20 : 26} fill="currentColor" />
          </span>
          {length && (
            <span className="absolute bottom-4 right-4 rounded-sm bg-ink/80 px-2 py-0.5 text-sm font-semibold tabular-nums text-white">{length}</span>
          )}
          {caption && <span className="serif absolute bottom-3 left-4 text-lg text-white">{caption}</span>}
        </button>
      )}
    </div>
  );
  // Always in the same box: a video that moves to another place in the page starts again.
  return L(
    <div className={subtitles ? "text-white" : "contents"}>
      {picture}
      {subtitles && (
        <div className="rounded-b-lg bg-ink pb-3">
          {/* On a phone: room for three lines, so the buttons do not move while the video plays. In the chat: smaller, and room for four. */}
          {subtitles.line !== null && (
            <p
              data-no-localize
              lang={subtitles.shown}
              className={`grid content-center whitespace-pre-line bg-black px-3.5 py-2 text-center font-semibold leading-[1.4] text-white [overflow-wrap:anywhere] ${
                chat ? "min-h-[calc(5.6em+1rem)] text-[17px]" : "min-h-[calc(4.2em+1rem)] text-[21px]"
              }`}
            >
              {subtitles.line}
            </p>
          )}
          <div role="group" aria-label="Subtitles" className="flex flex-wrap items-center gap-2 px-4 pt-3">
            <span aria-hidden className="w-full text-sm font-semibold">
              Subtitles
            </span>
            {[...subtitles.languages, { lang: "off", name: "Off" }].map(({ lang, name }) => (
              <button
                key={lang}
                type="button"
                lang={lang === "off" ? undefined : lang}
                data-no-localize={lang === "off" ? undefined : true}
                aria-pressed={lang === subtitles.shown}
                onClick={() => control.current?.pick(lang)}
                className={`min-h-11 min-w-[60px] cursor-pointer rounded-full border-[1.5px] px-4 py-1.5 font-semibold transition ${
                  lang === subtitles.shown ? "border-sun bg-sun text-ink" : "border-white/55 text-white hover:border-white"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>,
  );
}
