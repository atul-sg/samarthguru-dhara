import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import type { Category } from "@/lib/articles";
import { getCategoriesSafe, getPostsSafe } from "@/lib/blog";
import { snippet } from "@/lib/seo";
import { wp } from "@/lib/site";
import { ArticleIndex } from "@/components/articles/ArticleIndex";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

const chips = (cats: Category[]): Category[] => [
  { id: 0, slug: "all", path: "/blog/", name: "All posts", description: "", seoTitle: "", count: 0 },
  ...cats,
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = (await getCategoriesSafe()).find((c) => c.slug === slug);
  if (!cat) return {};
  const title = `${cat.name}: Blog articles | Samarthguru Dhara`;
  const description = snippet(cat.description || `Articles from the Samarthguru Dhara blog filed under ${cat.name}: meditation, yoga and spiritual living.`);
  return { title: { absolute: title }, description, alternates: { canonical: cat.path }, openGraph: { title, description, url: cat.path } };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const [posts, cats] = await Promise.all([getPostsSafe(), getCategoriesSafe()]);
  if (!posts) redirect(wp(`/category/${slug}/`));
  const cat = cats.find((c) => c.slug === slug);
  if (!cat) notFound();
  return (
    <ArticleIndex
      eyebrow="Blog"
      title={cat.name}
      lead={cat.description || `Articles filed under ${cat.name}.`}
      crumbs={[{ label: "Wisdom", href: "/wisdom/" }, { label: "Blog", href: "/blog/" }, { label: cat.name }]}
      items={posts.filter((p) => p.categories.some((c) => c.slug === slug))}
      categories={chips(cats)}
      current={cat.path}
    />
  );
}
