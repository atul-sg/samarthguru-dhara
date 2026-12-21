import type { Metadata } from "next";
import ThankYouCard from "@/components/ThankYouCard";
import { getThankYouPage, thankYouMeta } from "@/lib/thank-you-page";

// Message and WhatsApp link are set on /admin/thank-you-pages/ and read on every visit.
export const dynamic = "force-dynamic";
const SLUG = "thank-you-siddharth-dhyan-yoga";

export async function generateMetadata(): Promise<Metadata> {
  return thankYouMeta(await getThankYouPage(SLUG));
}

export default async function Page() {
  return <ThankYouCard page={await getThankYouPage(SLUG)} />;
}
