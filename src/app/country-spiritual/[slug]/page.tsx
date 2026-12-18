import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GURU_TERMS, gurusWithTerm } from "@/lib/articles";
import { pageMeta } from "@/lib/seo";
import { ArticleIndex } from "@/components/articles/ArticleIndex";

// WordPress grouped the spiritual gurus by a "country-spiritual" tag (e.g. /country-spiritual/global/).
export const dynamicParams = false;
export const generateStaticParams = () => GURU_TERMS.map((t) => ({ slug: t.slug }));

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => GURU_TERMS.find((t) => t.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = find((await params).slug);
  if (!t) return {};
  return pageMeta(t.path, {
    title: `${t.name} Spiritual Gurus | Samarthguru Dhara`,
    description: t.description || `The lives and teachings of ${t.name.toLowerCase()} spiritual gurus and saints, from Kabir and Dadu Dayal to Meerabai and Guru Nanak, in Samarthguru Dhara's Insight.`,
  });
}

export default async function GuruTermPage({ params }: Props) {
  const t = find((await params).slug);
  if (!t) notFound();
  return (
    <ArticleIndex
      crumb={t.name}
      title={`${t.name} spiritual gurus`}
      lead={t.description || "The lives and teachings of saints and masters whose words still guide seekers."}
      items={gurusWithTerm(t.slug).sort((a, b) => a.title.localeCompare(b.title))}
      showDate={false}
      categories={GURU_TERMS}
    />
  );
}
