import type { Article } from "@/lib/articles";
import { readMinutes } from "@/lib/articles";
import { PHOTOS } from "@/lib/site";

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export function ArticleCard({ a, showDate = true }: { a: Article; showDate?: boolean }) {
  return (
    <a href={a.path} className="card card-link no-underline">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={a.image?.url || PHOTOS.flame} alt={a.image?.alt || ""} loading="lazy" className="aspect-[342/252] w-full object-cover" />
      <div className="flex flex-1 flex-col gap-2 p-5">
        {showDate && (
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">
            {fmt(a.date)} · {readMinutes(a)} min read
          </span>
        )}
        <h3 className="text-lg">{a.title}</h3>
        <p className="line-clamp-3 flex-1 text-sm text-muted">{a.excerpt}</p>
        <span className="text-sm font-semibold text-forest">Read the article →</span>
      </div>
    </a>
  );
}

export function ArticleGrid({ items, showDate }: { items: Article[]; showDate?: boolean }) {
  if (!items.length) return <p className="text-muted">Articles will appear here soon.</p>;
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((a) => (
        <ArticleCard key={a.id} a={a} showDate={showDate} />
      ))}
    </div>
  );
}

export { fmt as fmtArticleDate };
