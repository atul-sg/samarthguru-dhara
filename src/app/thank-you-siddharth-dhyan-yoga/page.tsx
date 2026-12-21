import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Home, MessageCircle } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { Section } from "@/components/ui";

/** Where the 3-day Siddharth Dhyan Yoga registration lands (same URL as on WordPress). */
const WHATSAPP_GROUP = "https://chat.whatsapp.com/Iemgx4RJgMuH13e6LDpZkJ";
const PATH = "/thank-you-siddharth-dhyan-yoga/";

export const metadata: Metadata = {
  ...pageMeta(PATH, {
    title: "Thank You | 3-Day Siddharth Dhyan Yoga | Samarthguru Dhara",
    description:
      "Thank you for your interest in the 3-Day Siddharth Dhyan Yoga at Samarthguru Dham, Murthal. Join the WhatsApp group for session details and updates.",
  }),
  // A page people reach after registering: no use in search results.
  robots: { index: false, follow: true },
};

export default function ThankYouSiddharthDhyanYoga() {
  return (
    <Section tone="cream" className="min-h-[60vh]">
      <div className="mx-auto max-w-2xl rounded-lg bg-white p-8 text-center shadow-soft md:p-12">
        <CheckCircle2 size={56} className="mx-auto mb-5 text-leaf" aria-hidden />
        <h1 className="mb-4 text-forest" style={{ fontSize: "clamp(1.9rem, 4vw, 2.8rem)" }}>
          Thank you!
        </h1>
        <p className="lead mb-6">
          Thank you for showing interest in the <strong>3-Day Siddharth Dhyan Yoga</strong> at Samarthguru Dham, Murthal.
        </p>
        <p className="mb-6 text-lg font-semibold text-forest">Join the WhatsApp group to get session details &amp; updates 👇</p>
        <a href={WHATSAPP_GROUP} target="_blank" rel="noopener" className="btn btn-leaf">
          <MessageCircle size={18} /> Join WhatsApp Group
        </a>
        <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          <Link href="/siddharth-dhyan-yoga/" className="inline-flex items-center gap-1 text-forest hover:underline">
            About Siddharth Dhyan Yoga <ArrowRight size={14} />
          </Link>
          <Link href="/" className="inline-flex items-center gap-1 text-forest hover:underline">
            <Home size={14} /> Back to homepage
          </Link>
        </div>
      </div>
    </Section>
  );
}
