import type { Metadata } from "next";
import Link from "next/link";
import { Play } from "lucide-react";
import { Eyebrow, Section, SectionHead } from "@/components/ui";
import { BeginProgram, GuideCards } from "@/components/MeditationGuide";
import PhotoHero from "@/components/PhotoHero";
import { MEDITATION_GUIDES, guidePath } from "@/lib/meditation-guides";
import { SEO, SITE_URL, ldJson, pageMeta } from "@/lib/seo";
import { PHOTOS } from "@/lib/site";

export const metadata: Metadata = pageMeta("/meditation/");

const GUIDED = MEDITATION_GUIDES.find((g) => g.practices)!;
const LIFE = ["meditation-for-stress", "how-to-stop-overthinking", "meditation-for-sleep"];
const INNER = ["what-is-samadhi", "what-is-kundalini-awakening"];
const pick = (slugs: string[]) => MEDITATION_GUIDES.filter((g) => slugs.includes(g.slug));
/** Whatever is in no other group, so that a new guide always shows. */
const BEGIN = MEDITATION_GUIDES.filter((g) => g !== GUIDED && !g.section && ![...LIFE, ...INNER].includes(g.slug));

const LIST_LD = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: SEO["/meditation/"].title,
  description: SEO["/meditation/"].description,
  url: `${SITE_URL}/meditation/`,
  publisher: { "@id": `${SITE_URL}/#organization` },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: MEDITATION_GUIDES.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.h1, url: SITE_URL + guidePath(g) })),
  },
};

export default function MeditationGuidesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(LIST_LD)} />
      <PhotoHero crumbs={[{ label: "Meditation guides" }]} eyebrow="Learn meditation" title="Meditation guides" image={PHOTOS.guidesHub} imageAlt="Seekers meditating together in a park" position="50% 50%">
        <p>Clear answers to the questions seekers ask most, drawn from the discourses of Samarthguru Siddharth Aulia.</p>
      </PhotoHero>

      <div className="wrap relative z-10 -mt-20">
        <article className="grid overflow-hidden rounded-lg bg-white shadow-soft md:grid-cols-[42%_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS[GUIDED.photo]} alt={GUIDED.photoAlt} className="h-52 w-full object-cover md:h-full" />
          <div className="p-7 md:p-10">
            <Eyebrow>Practise now</Eyebrow>
            <h2 className="h2 mb-3">{GUIDED.h1}</h2>
            <p className="mb-6 text-[1.05rem] text-muted">{GUIDED.card}</p>
            <ul className="mb-7 grid gap-x-8 sm:grid-cols-2">
              {GUIDED.practices!.map((p) => (
                <li key={p.h} className="border-t border-line py-2.5">
                  <span className="block font-head font-bold">{p.h}</span>
                  <span className="text-sm text-muted">{p.length}</span>
                </li>
              ))}
            </ul>
            <Link href={guidePath(GUIDED)} className="btn btn-leaf">
              <Play size={17} fill="currentColor" /> Start a practice
            </Link>
          </div>
        </article>
      </div>

      <Section>
        <SectionHead eyebrow="First steps" title="Begin here" />
        <GuideCards guides={BEGIN} />
      </Section>
      <Section tone="cream">
        <SectionHead eyebrow="In daily life" title="For calmer days and nights" />
        <GuideCards guides={pick(LIFE)} />
      </Section>
      <Section>
        <SectionHead eyebrow="Wisdom" title="The inner journey" lead="Samadhi, Kundalini, karma and what lies beyond death, as Samarthguru explains them." />
        <GuideCards guides={[...pick(INNER), ...MEDITATION_GUIDES.filter((g) => g.section === "wisdom")]} columns={4} />
      </Section>
      <BeginProgram />
    </>
  );
}
