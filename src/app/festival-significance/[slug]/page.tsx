import type { Metadata } from "next";
import { FESTIVALS, findFestival } from "@/lib/articles";
import { ArticleView, articleMeta } from "@/components/articles/ArticleView";

export const dynamicParams = false;
export const generateStaticParams = () => FESTIVALS.map((p) => ({ slug: p.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return articleMeta(findFestival((await params).slug));
}

export default async function Page({ params }: Props) {
  return <ArticleView a={findFestival((await params).slug)} />;
}
