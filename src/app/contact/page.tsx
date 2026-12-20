import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageHead, Section, SectionHead } from "@/components/ui";
import ContactSection from "@/components/ContactSection";
import { ASHRAMS } from "@/lib/content";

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
      <Section tone="cream">
        <SectionHead
          eyebrow="Visit us"
          title="Our ashrams"
          lead="Newcomers are welcome to visit, sit in satsang and see a Dham before joining a program. Call ahead so the team can keep a time for you."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {ASHRAMS.map((a) => (
            <div key={a.name} className="flex flex-col rounded-lg bg-white p-7 shadow-soft">
              <h3 className="mb-2 text-xl">{a.name}</h3>
              <p className="mb-3 flex-1 text-muted">{a.place}</p>
              <a href={`tel:${a.tel}`} className="mb-2 font-semibold text-forest">
                {a.phone}
              </a>
              <a href={a.map} target="_blank" rel="noopener" className="text-sm font-semibold text-forest">
                Get directions
              </a>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
