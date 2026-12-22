"use client";

import { useState } from "react";
import { useLocalize } from "@/i18n/client";

/** A rich-text description clamped to a few lines, with a Read more toggle. */
export default function ReadMore({ html }: { html: string }) {
  const L = useLocalize();
  const [open, setOpen] = useState(false);
  return L(
    <div>
      <div className={`rich text-[0.95rem] text-muted ${open ? "" : "line-clamp-3"}`} dangerouslySetInnerHTML={{ __html: html }} />
      <button type="button" onClick={() => setOpen(!open)} className="mt-1 font-head text-sm font-bold text-forest">
        {open ? "Show less" : "Read more"}
      </button>
    </div>
  );
}
