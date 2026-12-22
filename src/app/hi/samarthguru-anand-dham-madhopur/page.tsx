import Page, { metadata as english } from "@/app/samarthguru-anand-dham-madhopur/page";
import { hindiMeta, hindiPage } from "@/i18n/server";

export const revalidate = 900;
export const metadata = hindiMeta(english);
export default hindiPage(Page);
