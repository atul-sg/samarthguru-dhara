import { getCategoriesSafe, getPosts } from "@/lib/blog";
import { pageMeta } from "@/lib/seo";
import { ArticleIndex } from "@/components/articles/ArticleIndex";

export const revalidate = 3600;

export const metadata = pageMeta("/blog/", {
  title: "Blog: Meditation, Yoga & Spiritual Living",
  description:
    "Articles from Samarthguru Dhara on meditation, Dhyan Yoga, Bhakti and Jnana Yoga, relationships, wellness retreats near Delhi and spiritual intelligence in daily life.",
});


export default async function BlogPage() {
  const [posts, cats] = await Promise.all([getPosts(), getCategoriesSafe()]);
  return (
    <ArticleIndex
      eyebrow="Wisdom"
      title="Blog"
      lead="Articles on meditation, yoga, relationships and inner science, written for seekers, not scholars."
      crumbs={[{ label: "Wisdom", href: "/wisdom/" }, { label: "Blog" }]}
      items={posts}
      categories={[{ id: 0, slug: "all", path: "/blog/", name: "All posts", description: "", seoTitle: "", count: 0 }, ...cats]}
      current="/blog/"
    />
  );
}
