import Page, { metadata as english } from "@/app/spiritual-guide/page";
import { hindiMeta, hindiPage } from "@/i18n/server";

export const revalidate = 600;
export const metadata = hindiMeta(english);
export default hindiPage(Page);
