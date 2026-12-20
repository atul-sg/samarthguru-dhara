import type { Metadata } from "next";
import { ldJson, pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, Briefcase, Home, Lightbulb, MonitorPlay, Sprout } from "lucide-react";
import { CtaStrip, Eyebrow, FaqList, PageHead, Section, SectionHead, Ticks } from "@/components/ui";
import { DHYAN_FAQ } from "@/lib/content";
import { getUpcoming } from "@/lib/cal";
import { dateRange } from "@/lib/format";
import { programImage } from "@/lib/program-images";
import { PHOTOS } from "@/lib/site";

export const metadata: Metadata = pageMeta("/siddharth-dhyan-yoga/");
export const revalidate = 900;

const BENEFITS: [string, string][] = [
  ["Productivity and inner peace", "Sharper focus, more creativity and a deep calm that stays with you through the working day."],
  ["Meditation you can keep", "Simple, powerful techniques that fit into a daily routine, not just a retreat."],
  ["Harmonious relationships", "Clearer communication and emotional intelligence, at home and at work."],
  ["The Eightfold path, lived", "Timeless wisdom applied to build a balanced, joyful life with less stress."],
  ["A closer bond with yourself", "Self-awareness that brings authenticity, inner peace and steady personal growth."],
  ["Better sleep and vitality", "Less anxiety, deeper rest and more energy through daily mindfulness."],
];

const WHO = [
  { icon: Briefcase, t: "Professionals and entrepreneurs", d: "Better focus, decisions and stress management for a career that does not cost you your peace." },
  { icon: Lightbulb, t: "Creative thinkers", d: "Mental clarity and fresh inspiration, and a way through creative blocks." },
  { icon: Sprout, t: "Anyone seeking peace and growth", d: "Whether it is stress, emotional struggle or a search for meaning, the tools here last a lifetime." },
];

const VOICES: [string, string][] = [
  ["It gave me the clarity and calm I needed. I feel more centred and better able to handle life's challenges.", "Rohan"],
  ["I had tried many meditation courses before. This one reduced my stress and anxiety, and my productivity has gone up.", "Vikash"],
  ["My mental health, productivity and relationships have all improved. I am more balanced and happier than ever.", "Vandana"],
];

export default async function DhyanPage() {
  const { programs, today } = await getUpcoming(180);
  const dates = programs.filter((p) => /siddh?arth\s+dhyan\s+yog/i.test(p.title) && p.start_date >= today).slice(0, 6);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: DHYAN_FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(faqLd)} />
      <PageHead
        crumbs={[{ label: "Programs", href: "/upcoming-program/" }, { label: "Siddharth Dhyan Yoga" }]}
        eyebrow="Level 1 of the Sahaj Yoga path"
        title="Siddharth Dhyan Yoga"
        lead="The first step, and the one that changes the most. In three days you learn to meditate properly — and the stress, the strain in your relationships and the dullness you have been carrying begin to loosen their hold."
      />
      <Section>
        <div className="grid items-center gap-14 md:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.lakeMeditation} alt="Seekers meditating by the lake" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover shadow-soft" />
          <div>
            <Eyebrow>What is taught</Eyebrow>
            <h2 className="h2 mb-5">The Eightfold path of the Buddha, made practical</h2>
            <p className="mb-4 text-[1.05rem] text-muted">
              Siddharth Dhyan Yoga carries the Buddha&apos;s Eightfold path out of the scriptures and into practice: right view, right
              intention, right speech, right action, right livelihood, right effort, right mindfulness and right concentration — each one
              as something you do, not something you believe.
            </p>
            <p className="mb-3 font-semibold">Three techniques are given, and they stay with you for life:</p>
            <ul className="mb-4 grid gap-2">
              {[
                ["Divine Sound (Surati)", "listening inward until the mind's noise settles into one sound."],
                ["Samadhi", "resting in that stillness without effort or expectation."],
                ["Divine Remembrance (Sumiran)", "keeping the thread of it through an ordinary working day."],
              ].map(([t, d]) => (
                <li key={t}>
                  <b className="text-forest">{t}</b> <span className="text-muted">— {d}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted">Neo-Sannyas initiation is offered to those who ask for it — never required, and never a condition for learning.</p>
          </div>
        </div>
      </Section>
      <Section tone="cream">
        <SectionHead eyebrow="How it is held" title="Three days with us, or six days at home" />
        <div className="grid gap-6 md:grid-cols-2">
          {[
            { icon: Home, t: "Residential retreat", m: "3 Days, Offline", d: "At an ashram, away from your routine: sessions morning and evening, satsang, simple sattvic food and quiet between them. Stay and meals are arranged for you." },
            { icon: MonitorPlay, t: "Online program", m: "6 Days, Online", d: "Two live Zoom sessions of 75 minutes every day for six days, guided by an acharya, from wherever you are." },
          ].map(({ icon: Icon, t, m, d }) => (
            <div key={t} className="rounded-lg bg-white p-7 shadow-soft">
              <div className="mb-4 flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-gold bg-cream text-forest">
                  <Icon size={22} />
                </span>
                <div>
                  <h3 className="text-xl">{t}</h3>
                  <span className="text-sm font-semibold text-forest">{m}</span>
                </div>
              </div>
              <p className="text-muted">{d}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section>
        <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Eyebrow>Why seekers come</Eyebrow>
            <h2 className="h2">What changes</h2>
          </div>
          <Ticks
            items={[
              "Stress and anxiety lose their constant edge.",
              "Sleep deepens, and mornings feel lighter.",
              "Anger and reaction slow down enough to be seen.",
              "Relationships ease — at home and at work.",
              "Boredom gives way to interest in ordinary things.",
              "Focus and clarity return to your work.",
              "A technique you can practise for the rest of your life.",
              "A sangha of seekers and an acharya you can ask.",
            ]}
          />
        </div>
      </Section>
      <Section tone="cream">
        <SectionHead
          eyebrow="Benefits"
          title="Why choose Siddharth Dhyan Yoga"
          lead="More than a meditation class, it is a way of living: mindfulness, emotional mastery and practical wisdom you carry into work and family life."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map(([t, d]) => (
            <div key={t} className="rounded-lg bg-white p-6 shadow-soft">
              <h3 className="mb-2 text-lg">{t}</h3>
              <p className="text-muted">{d}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section>
        <SectionHead eyebrow="Who it is for" title="Who can benefit from Siddharth Dhyan Yoga" />
        <div className="grid gap-6 md:grid-cols-3">
          {WHO.map(({ icon: Icon, t, d }) => (
            <div key={t} className="rounded-lg border border-line p-7">
              <span className="mb-4 grid h-12 w-12 place-items-center rounded-full border border-gold bg-cream text-forest">
                <Icon size={22} />
              </span>
              <h3 className="mb-2 text-xl">{t}</h3>
              <p className="text-muted">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 grid gap-8 rounded-lg bg-mist p-8 md:grid-cols-[1fr_1.4fr] md:items-center">
          <div>
            <Eyebrow>Designed by</Eyebrow>
            <h2 className="h2">A program by Samarthguru Siddharth Aulia</h2>
          </div>
          <p className="text-muted">
            Samarthguru Siddharth Aulia is a spiritual master, meditation teacher and author. His teaching joins ancient spiritual traditions
            with practical self-development, and more than 50,000 people have taken this first step with him.{" "}
            <Link href="/samarthguru-siddharth-aulia/" className="font-semibold text-forest">
              About Samarthguru
            </Link>
          </p>
        </div>
      </Section>
      <Section tone="cream">
        <SectionHead eyebrow="In their words" title="What participants say" />
        <div className="grid gap-6 md:grid-cols-3">
          {VOICES.map(([q, n]) => (
            <figure key={n} className="rounded-lg bg-white p-7 shadow-soft">
              <blockquote className="mb-4 font-serif text-xl italic text-ink">&ldquo;{q}&rdquo;</blockquote>
              <figcaption className="text-sm font-semibold text-forest">{n}</figcaption>
            </figure>
          ))}
        </div>
      </Section>
      <Section tone="mist">
        <SectionHead eyebrow="Upcoming" title="Next Dhyan Yoga dates" />
        {dates.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dates.map((p) => (
              <Link key={p.code} href={`/upcoming-program/${p.slug}/`} className="card card-link flex-row items-center gap-4 p-4 no-underline">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={programImage(p.title, p.program_id)} alt={p.title} className="h-20 w-20 shrink-0 rounded-sm object-cover" />
                <div className="min-w-0">
                  <b className="block font-head text-ink">{dateRange(p.start_date, p.end_date)}</b>
                  <span className="block truncate text-sm text-muted">{p.mode === "Online" ? "Online" : p.venue}</span>
                  <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-forest">
                    {p.mode} · View dates <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-muted">New dates are being scheduled — ask us and we will tell you the next one.</p>
        )}
        <CtaStrip ask="Ask for dates" askText="Namaste, please share the next Siddharth Dhyan Yoga dates." />
      </Section>
      <Section>
        <div className="mx-auto max-w-3xl">
          <SectionHead eyebrow="Before you ask" title="Questions seekers ask" />
          <FaqList items={DHYAN_FAQ} />
          <Link href="/samarthguru-sahaj-yoga/" className="btn btn-ghost mt-8">
            See all 28 levels <ArrowRight size={18} />
          </Link>
        </div>
      </Section>
    </>
  );
}
