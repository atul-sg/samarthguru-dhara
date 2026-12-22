"use client";

import { useEffect, useRef, useState } from "react";
import { useLocalize } from "@/i18n/client";

/** A rich-text description clamped to a few lines, with a Read more toggle when there is more to read. */
export default function ReadMore({ html }: { html: string }) {
  const L = useLocalize();
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const text = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = text.current;
    if (!el || open) return;
    // Also runs when a tab that was hidden is shown: only then has the text a height.
    const watch = new ResizeObserver(() => setLong(el.scrollHeight > el.clientHeight + 2));
    watch.observe(el);
    return () => watch.disconnect();
  }, [open]);
  return L(
    <div>
      <div ref={text} className={`rich text-[0.95rem] text-muted [&>p:last-child]:mb-0 ${open ? "" : "line-clamp-3"}`} dangerouslySetInnerHTML={{ __html: html }} />
      {long && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-1 cursor-pointer font-head text-sm font-bold text-forest">
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
