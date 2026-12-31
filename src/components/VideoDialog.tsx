"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { YoutubeIcon } from "@/components/SocialIcons";
import YouTube from "@/components/YouTube";
import { videoUrl } from "@/lib/assistant";
import { useLocalize } from "@/i18n/client";

/** `copy` = we keep the video in our own storage. `start` = the second to play from. */
type Video = { id: string; title: string; copy: boolean; start?: number };

/** One of Samarthguru's discourses over the page. Closing it stops the video. */
export default function VideoDialog({ video: v, onClose }: { video: Video; onClose: () => void }) {
  const L = useLocalize();
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!box.current?.open) box.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  return L(
    <dialog
      ref={box}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-label={v.title}
      className="m-auto w-[min(1100px,calc(100vw-1.5rem),calc((100dvh-11rem)*16/9))] max-w-none overflow-y-auto overflow-x-hidden rounded-lg bg-night p-0 text-white backdrop:bg-black/80"
    >
      <YouTube id={v.id} title={v.title} copy={v.copy} start={v.start} autoPlay className="aspect-video" />
      <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
        <div className="min-w-0">
          <p data-no-localize className="line-clamp-2 font-head font-bold leading-snug">
            {v.title}
          </p>
          {/* Going to YouTube closes the video here, so the two do not play at once. */}
          <a href={videoUrl(v)} target="_blank" rel="noopener" onClick={() => box.current?.close()} className="btn btn-ghost-light btn-sm mt-3">
            <YoutubeIcon className="h-[18px] w-[18px]" /> Watch on YouTube
          </a>
        </div>
        <button type="button" onClick={() => box.current?.close()} aria-label="Close" className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-light/15 transition hover:bg-light/25">
          <X size={20} aria-hidden />
        </button>
      </div>
    </dialog>,
  );
}
