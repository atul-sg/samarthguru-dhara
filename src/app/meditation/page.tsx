import type { Metadata } from "next";
import { CtaStrip, PageHead, Section, SectionHead } from "@/components/ui";
import { GuideCards } from "@/components/MeditationGuide";
import { PRACTICE_GUIDES, WISDOM_GUIDES } from "@/lib/meditation-guides";
import { pageMeta } from "@/lib/seo";
import { PHOTOS } from "@/lib/site";

export const metadata: Metadata = pageMeta("/meditation/");

export default function MeditationGuidesPage() {
  return (
    <>
      <PageHead
        crumbs={[{ label: "Meditation guides" }]}
        eyebrow="Learn meditation"
        title="Meditation guides"
        lead="Clear answers to the questions seekers ask most, drawn from the discourses of Samarthguru Siddharth Aulia."
        image={PHOTOS.dhyanOutdoor}
        imageAlt="A seeker meditating outdoors"
      />
      <Section>
        <GuideCards guides={PRACTICE_GUIDES} />
        <div className="mt-20">
          <SectionHead eyebrow="Wisdom" title="Questions of life and death" lead="What Samarthguru says about karma, death and what lies beyond." />
          <GuideCards guides={WISDOM_GUIDES} />
        </div>
      </Section>
      <Section tone="cream">
        <SectionHead
          eyebrow="Learn with a guide"
          title="Begin with Siddharth Dhyan Yoga"
          lead="Learn to meditate in three days at an ashram or six days online. No experience is needed."
        />
        <CtaStrip registerHref="/siddharth-dhyan-yoga/" registerLabel="See the program" />
      </Section>
    </>
  );
}
