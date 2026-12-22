"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { useLocalize } from "@/i18n/client";

/** Shows a thumbnail first and only loads the YouTube player when it is clicked. */
export default function YouTube({
  id,
  title,
  thumb,
  caption,
  className = "aspect-video rounded-lg shadow-soft",
}: {
  id: string;
  title: string;
  thumb?: string;
  caption?: string;
  className?: string;
}) {
  const L = useLocalize();
  const [play, setPlay] = useState(false);
  const img = thumb || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  return L(
    <div className={`relative overflow-hidden bg-ink ${className}`}>
      {play ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlay(true)} className="group absolute inset-0 cursor-pointer" aria-label={`Play: ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-forest shadow-lg transition group-hover:scale-110">
            <Play size={26} fill="currentColor" />
          </span>
          {caption && <span className="serif absolute bottom-3 left-4 text-lg text-white">{caption}</span>}
        </button>
      )}
    </div>
  );
}
