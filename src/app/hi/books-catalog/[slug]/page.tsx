import Page, { generateMetadata as english, generateStaticParams } from "@/app/books-catalog/[slug]/page";
import { hindiMeta, hindiPage } from "@/i18n/server";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 900;
export { generateStaticParams };
export const generateMetadata = async (props: Props) => hindiMeta(await english(props));
export default hindiPage(Page);
