import Page, { metadata as english } from "@/app/meditation/page";
import { hindiMeta, hindiPage } from "@/i18n/server";

export const metadata = hindiMeta(english);
export default hindiPage(Page);
