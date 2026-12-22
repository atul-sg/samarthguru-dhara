import Page, { generateMetadata as english } from "@/app/upcoming-program/[slug]/page";
import { hindiMeta, hindiPage } from "@/i18n/server";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 900;
export const generateMetadata = async (props: Props) => hindiMeta(await english(props));
export default hindiPage(Page);
