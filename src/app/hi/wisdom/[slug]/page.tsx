import Page, { generateMetadata as english } from "@/app/wisdom/[slug]/page";
import { hindiMeta, hindiPage } from "@/i18n/server";
import { WISDOM_GUIDES } from "@/lib/meditation-guides";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => WISDOM_GUIDES.map(({ slug }) => ({ slug }));
export const generateMetadata = async (props: Props) => hindiMeta(await english(props));
export default hindiPage(Page);
