import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { CtaStrip, FaqList, PageHead, Section, SectionHead } from "@/components/ui";
import { FAQ_ASHRAMS, FAQ_GENERAL } from "@/lib/content";

export const metadata: Metadata = pageMeta("/frequently-asked-questions/");

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [...FAQ_GENERAL, ...FAQ_ASHRAMS].map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHead
        crumbs={[{ label: "FAQ" }]}
        eyebrow="Questions seekers ask"
        title="Frequently asked questions"
        lead="About Samarthguru Dhara, the path, the programs and the three Dhams. If your question is not here, ask us directly — we answer every message."
      />
      <Section>
        <div className="mx-auto max-w-3xl">
          <SectionHead eyebrow="General" title="About Samarthguru Dhara" />
          <FaqList items={FAQ_GENERAL} />
        </div>
      </Section>
      <Section tone="cream">
        <div className="mx-auto max-w-3xl">
          <SectionHead eyebrow="Ashrams" title="The three Dhams" />
          <FaqList items={FAQ_ASHRAMS} />
          <CtaStrip />
        </div>
      </Section>
    </>
  );
}
