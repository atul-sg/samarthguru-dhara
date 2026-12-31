import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ArrowUpRight, BookOpen, CalendarHeart, Flower2, Users } from "lucide-react";
import { GuideCards } from "@/components/MeditationGuide";
import { WISDOM_GUIDES } from "@/lib/meditation-guides";
import { CtaStrip, PageHead, Section, SectionHead } from "@/components/ui";
import { festivalsHref } from "@/lib/site";
import { ARTICLES, articleImage, articleUrl } from "@/lib/content";

export const metadata: Metadata = pageMeta("/wisdom/");

const TRACKS = [
  { icon: Flower2, t: "Meditation guides", d: "How to meditate, what Samadhi is, and how to ease stress and overthinking, from Samarthguru's discourses.", cta: "Read the guides", href: "/meditation/" },
  { icon: BookOpen, t: "The blog", d: "About forty articles on meditation, yoga, relationships and inner science — written for seekers, not scholars.", cta: "Read the blog", href: "/blog/" },
  { icon: CalendarHeart, t: "Festival significance", d: "What each festival of the year actually points to in a seeker's life, beyond ritual and date.", cta: "Explore festivals", href: festivalsHref },
  { icon: Users, t: "Insight: spiritual gurus", d: "Dadu Dayal, Malukdas, Guru Arjun Dev Ji and other masters whose songs carry the same silence we practise.", cta: "Read Insight", href: "/spiritual-gurus/" },
];

export default function WisdomPage() {
  return (
    <>
      <PageHead
        crumbs={[{ label: "Wisdom" }]}
        eyebrow="Read & reflect"
        title="Wisdom"
        lead="Writings from the path: around forty articles on meditation and living, the meaning behind our festivals, and the saints whose words still guide seekers."
      />
      <Section>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {TRACKS.map(({ icon: Icon, t, d, cta, href }) => (
            <a key={t} href={href} className="card card-link p-7 no-underline">
              <span className="mb-4 grid h-[54px] w-[54px] place-items-center rounded-full border border-gold bg-cream text-forest">
                <Icon size={24} />
              </span>
              <h3 className="mb-2 text-xl">{t}</h3>
              <p className="mb-5 flex-1 text-muted">{d}</p>
              <span className="inline-flex items-center gap-1 font-head font-bold text-forest">
                {cta} <ArrowUpRight size={16} />
              </span>
            </a>
          ))}
        </div>
      </Section>
      <Section tone="mist">
        <SectionHead title="Questions of life and death" lead="What Samarthguru says about karma, death and what lies beyond." />
        <GuideCards guides={WISDOM_GUIDES} columns={2} />
      </Section>
      <Section tone="cream">
        <SectionHead eyebrow="From the blog" title="Latest articles" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ARTICLES.map(([slug, title]) => (
            <a key={slug} href={articleUrl(slug)} className="card card-link no-underline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={articleImage(slug)} alt={title} loading="lazy" className="aspect-[342/252] w-full object-cover" />
              <div className="flex flex-1 flex-col gap-2 p-5">
                <h3 className="flex-1 text-lg">{title}</h3>
                <span className="text-sm font-semibold text-forest">Read the article →</span>
              </div>
            </a>
          ))}
        </div>
        <CtaStrip ask="Ask a question on WhatsApp" />
      </Section>
    </>
  );
}
