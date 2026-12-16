"use client";

/**
 * An Insight listing (spiritual gurus, festival significance), laid out like the old WordPress archive page: a search
 * box, then cards with the picture, the title in capitals and a "Read More" button, newest first;
 * on wide screens a "Recent Articles" column sits beside it.
 */
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

export type GuruCard = { path: string; title: string; image: string; alt: string };
export type RecentArticle = { href: string; title: string; image: string };

export default function GuruListing({ items, recent, noun = "spiritual guru" }: { items: GuruCard[]; recent: RecentArticle[]; noun?: string }) {
  const [q, setQ] = useState("");
  const [applied, setApplied] = useState("");
  const shown = useMemo(() => {
    const words = applied.toLowerCase().split(/\s+/).filter(Boolean);
    return words.length ? items.filter((g) => words.every((w) => g.title.toLowerCase().includes(w))) : items;
  }, [items, applied]);

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_300px]">
      <div>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setApplied(q);
          }}
          className="mb-8 flex gap-3"
        >
          <label htmlFor="guru-search" className="sr-only">
            Search {noun}s
          </label>
          <input
            id="guru-search"
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              if (!e.target.value) setApplied("");
            }}
            placeholder="Search..."
            className="input flex-1 !rounded-lg !border-[#f6c9b6]"
          />
          <button type="submit" className="btn btn-forest !rounded-lg">
            <Search size={17} className="sm:hidden" />
            <span className="hidden sm:inline">Search Post</span>
          </button>
        </form>

        {shown.length === 0 ? (
          <p className="text-muted">No {noun} matches “{applied}”.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {shown.map((g) => (
              <article key={g.path} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-soft">
                <a href={g.path} className="block overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.image} alt={g.alt} loading="lazy" className="aspect-[3/2] w-full object-cover transition duration-300 hover:scale-[1.03]" />
                </a>
                <div className="flex flex-1 flex-col gap-4 p-5">
                  <h2 className="line-clamp-2 font-head text-lg font-bold uppercase leading-snug tracking-wide text-ink">
                    <a href={g.path} className="text-ink no-underline hover:text-forest">
                      {g.title}
                    </a>
                  </h2>
                  <a href={g.path} className="btn btn-leaf btn-sm mt-auto w-fit !rounded-md" aria-label={`Read more: ${g.title}`}>
                    Read More
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {recent.length > 0 && (
        <aside className="rounded-2xl bg-white p-6 shadow-soft lg:sticky lg:top-28">
          <h2 className="mb-4 border-b border-gold pb-2 font-head text-xl text-forest">Recent Articles</h2>
          <ul className="grid gap-4">
            {recent.map((r) => (
              <li key={r.href}>
                <a href={r.href} className="flex items-center gap-3 no-underline">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.image} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-md object-cover" />
                  <span className="text-[0.95rem] font-semibold leading-snug text-ink hover:text-forest">{r.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
