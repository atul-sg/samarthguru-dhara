import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, postsInCategory } from "@/lib/articles";
import { pageMeta } from "@/lib/seo";
import { ArticleIndex } from "@/components/articles/ArticleIndex";

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ slug: c.slug }));

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = find((await params).slug);
  if (!c) return {};
  return pageMeta(c.path, { title: c.seoTitle || `${c.name} Archives - Samarthgurudhara`, description: c.description || `Articles about ${c.name.toLowerCase()} from Samarthguru Dhara.` });
}

export default async function CategoryPage({ params }: Props) {
  const c = find((await params).slug);
  if (!c) notFound();
  return (
    <ArticleIndex
      crumb={c.name}
      title={c.name}
      lead={c.description || `Articles about ${c.name.toLowerCase()}.`}
      items={postsInCategory(c.slug)}
      categories={CATEGORIES}
    />
  );
}
