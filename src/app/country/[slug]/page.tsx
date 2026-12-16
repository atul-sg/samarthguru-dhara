import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FESTIVAL_TERMS, festivalsWithTerm } from "@/lib/articles";
import { pageMeta } from "@/lib/seo";
import { ArticleIndex } from "@/components/articles/ArticleIndex";

// WordPress grouped the festival articles by a "country" tag (e.g. /country/global/).
export const dynamicParams = false;
export const generateStaticParams = () => (FESTIVAL_TERMS.length ? FESTIVAL_TERMS.map((t) => ({ slug: t.slug })) : [{ slug: "none" }]);

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => FESTIVAL_TERMS.find((t) => t.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = find((await params).slug);
  if (!t) return {};
  return pageMeta(t.path, {
    title: `${t.name} Festivals: Meaning & Rituals | Samarthguru Dhara`,
    description:
      t.description && t.description.length > 80
        ? t.description
        : `The ${t.name.toLowerCase()} festivals of the year and their spiritual meaning: stories, rituals, vrat kathas and dates, from Samarthguru Dhara's Insight section.`,
  });
}

export default async function FestivalTermPage({ params }: Props) {
  const t = find((await params).slug);
  if (!t) notFound();
  return (
    <ArticleIndex
      crumbs={[{ label: "Wisdom", href: "/wisdom/" }, { label: "Festival significance", href: "/festival-significance/" }, { label: t.name }]}
      title={`${t.name} festivals`}
      lead="The customs, rituals and spiritual meaning of each festival of the year."
      items={festivalsWithTerm(t.slug).sort((a, b) => (a.date < b.date ? 1 : -1))}
      showDate={false}
      categories={FESTIVAL_TERMS}
    />
  );
}
