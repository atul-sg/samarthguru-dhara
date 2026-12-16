import type { Metadata } from "next";
import { FESTIVALS, findFestival } from "@/lib/articles";
import { ArticleView, articleMeta } from "@/components/articles/ArticleView";

export const dynamicParams = false;
// Next needs at least one path for a static segment; with no festivals imported this one 404s.
export const generateStaticParams = () => (FESTIVALS.length ? FESTIVALS.map((p) => ({ slug: p.slug })) : [{ slug: "none" }]);

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return articleMeta(findFestival((await params).slug));
}

export default async function Page({ params }: Props) {
  return <ArticleView a={findFestival((await params).slug)} />;
}
