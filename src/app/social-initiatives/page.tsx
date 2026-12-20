import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ldJson, pageMeta } from "@/lib/seo";
import { FaqList, PageHead, Section, SectionHead, Ticks } from "@/components/ui";
import { PHOTOS } from "@/lib/site";

export const metadata: Metadata = pageMeta("/social-initiatives/");

const INITIATIVES: { title: string; lead: string; items: string[]; close?: string }[] = [
  {
    title: "Trivir Public School: education for all",
    lead: "Near Karma Dham in Bihar, Trivir Public School brings quality education to children of rural, low-income families.",
    items: [
      "Affordable, accessible schooling for children from low-income families.",
      "Value-based learning that joins modern academics with ethical and spiritual teaching.",
      "Scholarships and financial aid for students in need.",
    ],
    close: "Its mission is to nurture young minds, build confidence and prepare children for a bright future. Donations and sponsorships help it reach more children.",
  },
  {
    title: "Rural healthcare and medical camps",
    lead: "Many people in rural India lack basic medical care. Free medical camps bring it to underserved communities.",
    items: [
      "General health check-ups and treatment of common ailments.",
      "Eye camps and free spectacles.",
      "Awareness programs on hygiene, nutrition and preventive care.",
      "Ayurvedic and holistic healing sessions.",
    ],
  },
  {
    title: "Women's empowerment",
    lead: "Programs that build women's economic independence, education and self-confidence.",
    items: [
      "Skill workshops in tailoring, handicrafts and entrepreneurship.",
      "Financial literacy, to manage and grow their resources.",
      "Health and wellness awareness.",
      "Self-reliance and leadership in local communities.",
    ],
    close: "Women trained in these programs have started small businesses and improved their families' finances.",
  },
  {
    title: "Tree planting and the environment",
    lead: "Spirituality and nature are deeply connected. Plantation drives and conservation work run at every ashram and in the villages around them.",
    items: [
      "Planting trees and keeping green spaces in villages and towns.",
      "Awareness of sustainable living and reducing pollution.",
      "Water conservation techniques for rural communities.",
    ],
  },
  {
    title: "Anna Seva: free food and community service",
    lead: "No one should go hungry. Regular food distribution camps serve:",
    items: ["Orphanages and old-age homes.", "Homeless people and those in need.", "Devotees and seekers during spiritual events."],
    close: "Every meal is freshly prepared and served with love by volunteers and seekers.",
  },
  {
    title: "Self-sustaining villages",
    lead: "Work towards rural communities that sustain themselves, through:",
    items: [
      "Organic farming for healthy, chemical-free food.",
      "Water conservation and rainwater harvesting.",
      "Renewable energy, including solar power for villages.",
    ],
  },
];

const FAQ: [string, string][] = [
  [
    "What social initiatives does Samarthguru Dhara run?",
    "Trivir Public School for underprivileged children, free medical camps, women's empowerment programs, tree planting and environmental work, Anna Seva food distribution, and self-sustaining village projects in organic farming, water conservation and solar energy.",
  ],
  [
    "How can I volunteer for these initiatives?",
    "You can teach at Trivir Public School, assist at medical camps, join plantation drives, help with food distribution or give skill training to women and young people. Sign up on our volunteer page or visit your nearest ashram.",
  ],
  [
    "How does Trivir Public School help children?",
    "Established near Karma Dham in Bihar, it offers free and low-cost schooling to children from rural families, value-based learning, scholarships for talented students and activities for all-round development.",
  ],
  [
    "How can I support the medical camps?",
    "Volunteer as a doctor, nurse or therapist, donate medical supplies, or sponsor a camp in a particular area. Write to us for details.",
  ],
  [
    "Can I donate to these initiatives?",
    "Yes. You can sponsor a student's education, a healthcare camp, tree planting or a women's empowerment project. All contributions go to social welfare work.",
  ],
  [
    "How do I hear about new projects?",
    "Subscribe to our newsletter, follow our social channels, or stay in touch with your local Dhyan Kendra to take part in upcoming seva.",
  ],
];

export default function SocialInitiativesPage() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <PageHead
        crumbs={[{ label: "About us", href: "/about-us/" }, { label: "Social initiatives" }]}
        eyebrow="Seva"
        title="Social initiatives"
        lead="True spirituality is incomplete without seva. Under the guidance of Samarthguru Siddharth Aulia, Samarthguru Dhara (formerly Oshodhara) serves society through education, healthcare, the environment and rural development, rooted in universal love, selfless giving and social harmony."
        image={PHOTOS.ganga}
        imageAlt="Karma Dham by the Ganga"
      />
      <Section>
        <SectionHead
          eyebrow="Our work"
          title="Six ways we serve"
          lead="Through its ashrams, volunteers and seekers, Samarthguru Dhara works for a kinder world, helping people live with dignity, peace and purpose."
        />
        <div className="grid gap-6 md:grid-cols-2">
          {INITIATIVES.map((x) => (
            <article key={x.title} className="rounded-lg bg-white p-7 shadow-soft">
              <h3 className="mb-3 text-xl">{x.title}</h3>
              <p className="mb-4 text-muted">{x.lead}</p>
              <Ticks items={x.items} />
              {x.close && <p className="mt-4 text-muted">{x.close}</p>}
            </article>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/volunteer/" className="btn btn-leaf">
            Volunteer <ArrowRight size={18} />
          </Link>
          <Link href="/donate/" className="btn btn-ghost">
            Donate
          </Link>
        </div>
      </Section>
      <Section tone="mist">
        <SectionHead eyebrow="Questions" title="About our social initiatives" />
        <FaqList items={FAQ} />
      </Section>
    </>
  );
}
