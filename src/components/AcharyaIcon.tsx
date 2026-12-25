"use client";

import { useState } from "react";
import { UserRound } from "lucide-react";
import { useLocalize } from "@/i18n/client";

/**
 * A small round picture of an acharya, from the calendar's schedule API (acharyaPhotos), or, when no photo is
 * kept or it cannot be loaded, a gender-neutral person icon in orange (owner, 2026-12-19).
 */
export function AcharyaIcon({ photo, name, size = 24 }: { photo?: string | null; name: string; size?: number }) {
  const L = useLocalize();
  const [failed, setFailed] = useState<string | null>(null);
  // The picture may already have failed before React takes over the page, when onError is no longer called.
  const check = (img: HTMLImageElement | null) => {
    if (photo && img?.complete && img.naturalWidth === 0) setFailed(photo);
  };
  if (photo && failed !== photo)
    // eslint-disable-next-line @next/next/no-img-element
    return <img ref={check} onError={() => setFailed(photo)} src={photo} alt="" title={L(name)} width={size} height={size} loading="lazy" className="shrink-0 rounded-full object-cover ring-1 ring-orange-200" style={{ width: size, height: size }} />;
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-orange-100 text-orange-500 ring-1 ring-orange-200" style={{ width: size, height: size }}>
      <UserRound size={Math.round(size * 0.68)} strokeWidth={2.2} />
    </span>
  );
}

/** The acharya's picture (or icon) and name, side by side. */
export function AcharyaName({ name, photos, size = 24, className = "" }: { name: string; photos?: Record<string, string>; size?: number; className?: string }) {
  const L = useLocalize();
  return L(
    <span className={`inline-flex items-center gap-2 align-middle ${className}`}>
      <AcharyaIcon name={name} photo={photos?.[name]} size={size} />
      <span>{name}</span>
    </span>,
  );
}
