"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useLocalize } from "@/i18n/client";

/** The pause after the last letter before suggestions are asked for. */
const PAUSE_MS = 250;

/**
 * The search box, with matching video titles under it while someone types. `within` is the page's choice as a query
 * ("?lang=en&group=life"), so the titles come only from the open tab and topic. The list of videos itself changes on
 * Enter, on Search, when a title is picked, or when the box is emptied.
 */
export default function DiscourseSearch({ value, within, onSearch }: { value: string; within: string; onSearch: (q: string) => void }) {
  const L = useLocalize();
  const id = useId();
  const box = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const asked = useRef<AbortController>(undefined);
  const [typed, setTyped] = useState(value);
  const [titles, setTitles] = useState<string[]>([]);
  const [at, setAt] = useState(-1);
  const open = titles.length > 0;

  const close = () => {
    clearTimeout(timer.current);
    asked.current?.abort();
    setTitles([]);
    setAt(-1);
  };
  useEffect(() => setTyped(value), [value]);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      asked.current?.abort();
    },
    [],
  );

  async function ask(q: string) {
    const mine = (asked.current = new AbortController());
    const p = new URLSearchParams(within);
    p.set("q", q);
    try {
      const res = await fetch(`/api/video-discourses/suggest/?${p}`, { signal: mine.signal });
      const { list } = res.ok ? ((await res.json()) as { list: string[] }) : { list: [] };
      if (mine.signal.aborted) return;
      setTitles(list);
      setAt(-1);
    } catch {
      // Without suggestions the search still works.
      if (!mine.signal.aborted) setTitles([]);
    }
  }

  function search(q: string) {
    close();
    setTyped(q);
    // On a phone the keyboard would cover the results.
    if (window.matchMedia("(pointer: coarse)").matches) box.current?.blur();
    onSearch(q.trim());
  }

  return L(
    <form
      role="search"
      className="relative"
      onSubmit={(e) => {
        e.preventDefault();
        search(typed);
      }}
    >
      <Search size={18} aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
      <input
        ref={box}
        type="search"
        className="input !pl-10 !pr-28"
        value={typed}
        maxLength={80}
        placeholder="Search videos"
        aria-label="Search videos"
        autoComplete="off"
        enterKeyHint="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={`${id}list`}
        aria-activedescendant={at >= 0 ? `${id}${at}` : undefined}
        onChange={(e) => {
          const q = e.target.value;
          setTyped(q);
          clearTimeout(timer.current);
          asked.current?.abort();
          if (q.trim()) timer.current = setTimeout(() => void ask(q.trim()), PAUSE_MS);
          else {
            close();
            if (!q && value) onSearch("");
          }
        }}
        onBlur={close}
        onKeyDown={(e) => {
          // Enter that ends a composed (Hindi) word is not a search.
          if (e.nativeEvent.isComposing || !open) return;
          if (e.key === "Enter" && titles[at]) {
            e.preventDefault();
            search(titles[at]);
          } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            // One more place than there are titles: the box itself.
            const places = titles.length + 1;
            setAt(((at + 1 + (e.key === "ArrowDown" ? 1 : places - 1)) % places) - 1);
          } else if (e.key === "Escape") {
            e.preventDefault();
            close();
          }
        }}
      />
      <button type="submit" className="btn btn-leaf btn-sm absolute right-1.5 top-1/2 -translate-y-1/2">
        Search
      </button>
      <ul
        id={`${id}list`}
        role="listbox"
        aria-label="Search videos"
        hidden={!open}
        data-no-localize
        className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-[60vh] overflow-y-auto rounded-lg border border-line bg-white py-1.5 shadow-soft"
      >
        {titles.map((title, i) => (
          <li
            key={title}
            id={`${id}${i}`}
            role="option"
            aria-selected={i === at}
            // The box keeps the focus while a title is pressed, or the list would close before the click counts.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => search(title)}
            className={`flex cursor-pointer items-start gap-3 px-4 py-2.5 text-[0.95rem] leading-snug hover:bg-cream-soft ${i === at ? "bg-cream-soft" : ""}`}
          >
            <Search size={15} aria-hidden className="mt-1 shrink-0 text-muted" />
            <span className="line-clamp-2">{title}</span>
          </li>
        ))}
      </ul>
    </form>,
  );
}
