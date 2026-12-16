import { CATEGORIES, POSTS } from "@/lib/articles";
import { ArticleIndex, indexMeta } from "@/components/articles/ArticleIndex";

export const metadata = indexMeta(
  "/blog/",
  "Blog - Samarthgurudhara",
  "Articles on meditation, yoga, relationships and inner science from Samarthguru Dhara."
);

export default function BlogPage() {
  return (
    <ArticleIndex
      crumb="Blog"
      title="Blog"
      lead="Articles on meditation, yoga, relationships and inner science, written for seekers rather than scholars."
      items={POSTS}
      categories={CATEGORIES}
    />
  );
}
