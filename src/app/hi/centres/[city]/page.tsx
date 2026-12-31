import Page, { generateMetadata as english } from "@/app/centres/[city]/page";
import { hindiMeta, hindiPage } from "@/i18n/server";

type Props = { params: Promise<{ city: string }> };

export const revalidate = 900;
export const generateStaticParams = () => [];
export const generateMetadata = async (props: Props) => hindiMeta(await english(props));
export default hindiPage(Page);
