import type { Metadata } from "next";
import type { Article, Category } from "@/lib/articles";
import { ARCHIVES } from "@/lib/articles";
import { pageMeta } from "@/lib/seo";
import { PageHead, Section } from "@/components/ui";
import { ArticleGrid } from "./ArticleCard";

/** Metadata for an article listing, using the old page's title and description when imported. */
export function indexMeta(path: string, fallbackTitle: string, fallbackDesc: string): Metadata {
  const old = ARCHIVES[path];
  return pageMeta(path, { title: old?.seoTitle || fallbackTitle, description: old?.description || fallbackDesc });
}

export function ArticleIndex({
  title,
  lead,
  crumb,
  items,
  showDate = true,
  categories,
}: {
  title: string;
  lead: string;
  crumb: string;
  items: Article[];
  showDate?: boolean;
  categories?: Category[];
}) {
  return (
    <>
      <PageHead crumbs={[{ label: "Wisdom", href: "/wisdom/" }, { label: crumb }]} eyebrow="Wisdom" title={title} lead={lead} />
      <Section>
        {categories && categories.length > 0 && (
          <nav aria-label="Categories" className="mb-8 flex flex-wrap gap-2">
            {categories.map((c) => (
              <a key={c.slug} href={c.path} className="rounded-full border border-gold bg-cream px-4 py-1.5 text-sm font-semibold text-forest no-underline hover:bg-sun">
                {c.name}
              </a>
            ))}
          </nav>
        )}
        <ArticleGrid items={items} showDate={showDate} />
      </Section>
    </>
  );
}
