"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useLocalize } from "@/i18n/client";

type Tab = { key: string; label: string; content: ReactNode; icon?: ReactNode; note?: string };

/**
 * Simple accessible tabs; the initial tab can come from ?tab= or ?family= in the address.
 * `cards` shows them as large tiles with an icon and a note instead of a row of words.
 */
export default function Tabs({
  tabs,
  param = "tab",
  initial,
  cards = false,
}: {
  tabs: Tab[];
  param?: string;
  initial?: string;
  cards?: boolean;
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
      <div
        className={
          cards
            ? "mb-12 grid grid-cols-2 gap-1.5 rounded-lg bg-white p-1.5 shadow-soft lg:grid-cols-4"
            : "mb-8 flex flex-wrap gap-1 border-b border-line sm:flex-nowrap sm:overflow-x-auto"
        }
        role="tablist"
      >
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
            className={
              cards
                ? `flex cursor-pointer flex-col items-start gap-3 rounded-[10px] p-4 text-left transition sm:flex-row sm:items-center sm:p-5 ${
                    active === t.key ? "bg-forest text-white" : "text-ink hover:bg-cream-soft"
                  }`
                : `-mb-px min-h-12 whitespace-nowrap border-b-2 px-4 py-3 font-head font-bold transition ${
                    active === t.key ? "border-gold text-forest" : "border-transparent text-muted hover:text-forest"
                  }`
            }
          >
            {cards ? (
              <>
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${active === t.key ? "bg-sun text-ink" : "bg-cream text-forest"}`}>
                  {t.icon}
                </span>
                <span>
                  <b className="block font-head text-lg leading-tight">{t.label}</b>
                  <span className={`text-sm ${active === t.key ? "text-white/85" : "text-muted"}`}>{t.note}</span>
                </span>
              </>
            ) : (
              t.label
            )}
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
