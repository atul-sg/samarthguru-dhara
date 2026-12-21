import type { Article, Category } from "@/lib/articles";
import { PageHead, Section } from "@/components/ui";
import { ArticleGrid } from "./ArticleCard";

export function ArticleIndex({
  title,
  lead,
  crumb,
  crumbs,
  items,
  showDate = true,
  categories,
  eyebrow = "Insight",
  current,
}: {
  title: string;
  lead: string;
  crumb?: string;
  crumbs?: { label: string; href?: string }[];
  items: Article[];
  showDate?: boolean;
  categories?: Category[];
  eyebrow?: string;
  /** Path of the category being shown, highlighted among the chips. */
  current?: string;
}) {
  return (
    <>
      <PageHead
        crumbs={crumbs ?? (crumb === "Insight" ? [{ label: "Wisdom", href: "/wisdom/" }, { label: crumb }] : [{ label: "Wisdom", href: "/wisdom/" }, { label: "Insight", href: "/spiritual-gurus/" }, { label: crumb || "" }])}
        eyebrow={eyebrow}
        title={title}
        lead={lead}
      />
      <Section>
        {categories && categories.length > 0 && (
          <nav aria-label="Categories" className="mb-8 flex flex-wrap gap-2">
            {categories.map((c) => (
              <a
                key={c.slug}
                href={c.path}
                aria-current={c.path === current ? "page" : undefined}
                className={`rounded-full border border-gold px-4 py-1.5 text-sm font-semibold text-forest no-underline hover:bg-sun ${c.path === current ? "bg-sun" : "bg-cream"}`}
              >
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
