import type { Metadata } from "next";
import { POSTS, findPost } from "@/lib/articles";
import { ArticleView, articleMeta } from "@/components/articles/ArticleView";

// Blog posts lived at the root of the old site (samarthgurudhara.org/<slug>/), so they stay there.
export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map((p) => ({ article: p.slug }));

type Props = { params: Promise<{ article: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return articleMeta(findPost((await params).article));
}

export default async function PostPage({ params }: Props) {
  return <ArticleView a={findPost((await params).article)} />;
}
