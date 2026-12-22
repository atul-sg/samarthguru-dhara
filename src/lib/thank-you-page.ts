import type { Metadata } from "next";
import { pageMeta, snippet } from "@/lib/seo";
import { getThankYouPage, type ThankYouPage } from "@/lib/thank-you";

export { getThankYouPage };

/** Thank-you pages are reached after registering: kept out of search results. */
export function thankYouMeta(page: ThankYouPage): Metadata {
  return {
    ...pageMeta(`/${page.slug}/`, { title: "Thank You | Samarthguru Dhara", description: snippet(page.message) }),
    robots: { index: false, follow: true },
  };
}
