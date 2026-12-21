import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { findPost, getPostsSafe, relatedPosts } from "@/lib/blog";
import { wp } from "@/lib/site";
import { ArticleView, articleMeta } from "@/components/articles/ArticleView";

/**
 * A blog post at its WordPress address (/<post-slug>/), read live from WordPress and shown in this
 * site's layout. Every other page has its own route, which Next.js matches before this one.
 */
export const revalidate = 3600;

type Props = { params: Promise<{ post: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return articleMeta((await findPost((await params).post)) || undefined);
}

export default async function PostPage({ params }: Props) {
  const { post: slug } = await params;
  const a = await findPost(slug);
  if (a === null) redirect(wp(`/${slug}/`)); // WordPress unreachable: open the post there
  if (!a) notFound();
  const posts = (await getPostsSafe()) || [];
  return <ArticleView a={a} related={relatedPosts(a, posts)} moreTitle="More from the blog" />;
}
