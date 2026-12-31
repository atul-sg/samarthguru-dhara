import Page, { generateMetadata as english } from "@/app/meditation/[slug]/page";
import { hindiMeta, hindiPage } from "@/i18n/server";
import { MEDITATION_GUIDES } from "@/lib/meditation-guides";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => MEDITATION_GUIDES.map(({ slug }) => ({ slug }));
export const generateMetadata = async (props: Props) => hindiMeta(await english(props));
export default hindiPage(Page);
