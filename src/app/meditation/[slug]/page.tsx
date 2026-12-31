import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MeditationGuide from "@/components/MeditationGuide";
import { MEDITATION_GUIDES, guidePath } from "@/lib/meditation-guides";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => MEDITATION_GUIDES.map(({ slug }) => ({ slug }));
const find = async ({ params }: Props) => {
  const { slug } = await params;
  return MEDITATION_GUIDES.find((g) => g.slug === slug);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const guide = await find(props);
  return guide ? pageMeta(guidePath(guide)) : {};
}

export default async function GuidePage(props: Props) {
  const guide = await find(props);
  if (!guide) notFound();
  return <MeditationGuide guide={guide} />;
}
