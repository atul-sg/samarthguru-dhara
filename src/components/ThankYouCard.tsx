import Link from "next/link";
import { ArrowRight, CheckCircle2, Home, MessageCircle } from "lucide-react";
import { Section } from "@/components/ui";
import type { ThankYouPage } from "@/lib/thank-you";

/** The thank-you card: the configured message and a button to the configured WhatsApp group. */
export default function ThankYouCard({ page }: { page: ThankYouPage }) {
  return (
    <Section tone="cream" className="min-h-[60vh]">
      <div className="mx-auto max-w-2xl rounded-lg bg-white p-8 text-center shadow-soft md:p-12">
        <CheckCircle2 size={56} className="mx-auto mb-5 text-leaf" aria-hidden />
        <h1 className="mb-4 text-forest" style={{ fontSize: "clamp(1.9rem, 4vw, 2.8rem)" }}>
          Thank you!
        </h1>
        <p className="lead mb-6 whitespace-pre-line">{page.message}</p>
        <p className="mb-6 text-lg font-semibold text-forest">Join the WhatsApp group to get session details &amp; updates 👇</p>
        <a href={page.whatsapp} target="_blank" rel="noopener" className="btn btn-leaf">
          <MessageCircle size={18} /> Join WhatsApp Group
        </a>
        <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          <Link href="/upcoming-program/" className="inline-flex items-center gap-1 text-forest hover:underline">
            Upcoming programs <ArrowRight size={14} />
          </Link>
          <Link href="/" className="inline-flex items-center gap-1 text-forest hover:underline">
            <Home size={14} /> Back to homepage
          </Link>
        </div>
      </div>
    </Section>
  );
}
