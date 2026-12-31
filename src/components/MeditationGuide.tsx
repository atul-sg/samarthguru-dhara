import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Crumbs, CtaStrip, Eyebrow, FaqList, Section, SectionHead } from "@/components/ui";
import YouTube from "@/components/YouTube";
import { PHOTOS } from "@/lib/site";
import { SITE_URL, ldJson } from "@/lib/seo";
import { MEDITATION_GUIDES, guidePath, type Guide } from "@/lib/meditation-guides";

const absolute = (url: string) => new URL(url, `${SITE_URL}/`).href;

const structured = (g: Guide) => [
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.h1,
    name: g.title,
    description: g.description,
    image: absolute(PHOTOS[g.photo]),
    datePublished: g.updated,
    dateModified: g.updated,
    url: SITE_URL + guidePath(g),
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    about: { "@id": `${SITE_URL}/samarthguru-siddharth-aulia/#person` },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: g.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  },
  ...g.videos.map((v) => ({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: g.description,
    thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
    uploadDate: v.uploaded,
    embedUrl: `https://www.youtube.com/embed/${v.id}`,
  })),
];

export function GuideCards({ guides }: { guides: Guide[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {guides.map((g) => (
        <Link key={g.slug} href={guidePath(g)} className="card card-link no-underline">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS[g.photo]} alt="" loading="lazy" className="aspect-[3/2] w-full object-cover" />
          <div className="flex flex-1 flex-col gap-2 p-6">
            <h3 className="text-xl">{g.h1}</h3>
            <p className="flex-1 text-muted">{g.card}</p>
            <span className="inline-flex items-center gap-1 font-head font-bold text-forest">
              Read the guide <ArrowRight size={16} />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function MeditationGuide({ guide: g }: { guide: Guide }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(structured(g))} />
      <section className="border-b border-gold bg-cream pb-14 pt-10">
        <div className="wrap">
          <Crumbs items={[{ label: "Meditation guides", href: "/meditation/" }, { label: g.h1 }]} />
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div className="rise">
              <Eyebrow>Meditation guide</Eyebrow>
              <h1 className="mb-5 text-forest" style={{ fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)" }}>
                {g.h1}
              </h1>
              <p className="lead">{g.answer}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTOS[g.photo]} alt={g.photoAlt} className="aspect-[4/3] w-full rounded-lg object-cover shadow-soft" />
          </div>
        </div>
      </section>

      <Section>
        <article className="mx-auto grid max-w-3xl gap-12 text-[1.05rem]">
          {g.sections.map((s) => (
            <section key={s.h}>
              <h2 className="mb-4 text-2xl md:text-3xl">{s.h}</h2>
              {s.p?.map((t) => (
                <p key={t} className="mb-4 text-muted">
                  {t}
                </p>
              ))}
              {s.steps && (
                <ol className="grid list-decimal gap-3 pl-6 text-muted marker:font-bold marker:text-forest">
                  {s.steps.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ol>
              )}
              {s.list && (
                <ul className="grid list-disc gap-3 pl-6 text-muted marker:text-forest">
                  {s.list.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
              {s.after && <p className="mt-5 text-muted">{s.after}</p>}
            </section>
          ))}
        </article>
      </Section>

      <Section tone="mist">
        <SectionHead eyebrow="Watch" title="Hear it from Samarthguru" lead="This guide is drawn from these discourses." />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {g.videos.map((v) => (
            <div key={v.id}>
              <YouTube id={v.id} title={v.title} copy />
              <h3 className="mt-3 text-lg">{v.title}</h3>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="mx-auto max-w-3xl">
          <SectionHead eyebrow="Questions" title="Frequently asked questions" />
          <FaqList items={g.faq} />
          {g.caution && <p className="mt-8 rounded-lg border border-gold bg-cream p-5 text-muted">{g.caution}</p>}
        </div>
      </Section>

      <Section tone="cream">
        <SectionHead
          eyebrow="Learn with a guide"
          title="Begin with Siddharth Dhyan Yoga"
          lead="Learn to meditate in three days at an ashram or six days online. No experience is needed."
        />
        <CtaStrip registerHref="/siddharth-dhyan-yoga/" registerLabel="See the program" />
        <div className="mt-16">
          <SectionHead title="More meditation guides" />
          <GuideCards guides={MEDITATION_GUIDES.filter((x) => x.slug !== g.slug).slice(0, 3)} />
        </div>
      </Section>
    </>
  );
}
