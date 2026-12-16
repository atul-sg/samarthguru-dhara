import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageHead } from "@/components/ui";
import ContactSection from "@/components/ContactSection";

export const metadata: Metadata = pageMeta("/contact/");

export default function ContactPage() {
  return (
    <>
      <PageHead
        crumbs={[{ label: "Contact" }]}
        eyebrow="We answer every message"
        title="Contact Samarthguru Dhara"
        lead="Write to us about programs, an ashram stay, books or a corporate session — or call and the team will guide you."
      />
      <ContactSection />
    </>
  );
}
