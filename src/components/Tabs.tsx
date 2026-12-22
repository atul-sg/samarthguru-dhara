"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useLocalize } from "@/i18n/client";

/** Simple accessible tabs; the initial tab can come from ?tab= or ?family= in the address. */
export default function Tabs({
  tabs,
  param = "tab",
  initial,
}: {
  tabs: { key: string; label: string; content: ReactNode }[];
  param?: string;
  initial?: string;
}) {
  const L = useLocalize();
  const [active, setActive] = useState(initial && tabs.some((t) => t.key === initial) ? initial : tabs[0]?.key);
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get(param);
    if (want && tabs.some((t) => t.key === want)) setActive(want);
    // A link to something inside a tab (e.g. ?tab=bhakti#prem-pad): scroll to it once that tab shows.
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, [param, tabs]);
  return L(
    <div>
      <div className="mb-8 flex flex-wrap gap-1 border-b border-line sm:flex-nowrap sm:overflow-x-auto" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={active === t.key}
            onClick={() => {
              setActive(t.key);
              const url = new URL(window.location.href);
              url.searchParams.set(param, t.key);
              window.history.replaceState(null, "", url);
            }}
            className={`-mb-px min-h-12 whitespace-nowrap border-b-2 px-4 py-3 font-head font-bold transition ${
              active === t.key ? "border-gold text-forest" : "border-transparent text-muted hover:text-forest"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.key} role="tabpanel" hidden={active !== t.key}>
          {t.content}
        </div>
      ))}
    </div>
  );
}
