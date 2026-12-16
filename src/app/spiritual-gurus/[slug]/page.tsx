import type { Metadata } from "next";
import { GURUS, findGuru } from "@/lib/articles";
import { ArticleView, articleMeta } from "@/components/articles/ArticleView";

export const dynamicParams = false;
export const generateStaticParams = () => GURUS.map((p) => ({ slug: p.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return articleMeta(findGuru((await params).slug));
}

export default async function Page({ params }: Props) {
  return <ArticleView a={findGuru((await params).slug)} />;
}
