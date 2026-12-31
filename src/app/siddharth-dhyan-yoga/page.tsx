import type { Metadata } from "next";
import { SEO, SITE_URL, ldJson, pageMeta } from "@/lib/seo";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Briefcase, CalendarHeart, Fingerprint, HeartHandshake, Home, Lightbulb, MonitorPlay, Moon, Route, Sprout, Target,
} from "lucide-react";
import { Crumbs, CtaStrip, Eyebrow, FaqList, Section, SectionHead, Ticks } from "@/components/ui";
import BookButton from "@/components/BookButton";
import ProgramTile from "@/components/ProgramTile";
import { WhatsappIcon } from "@/components/SocialIcons";
import PathWheel from "@/components/sadhna/PathWheel";
import Seeker from "@/components/sadhna/Seeker";
import { toBookable } from "@/lib/booking";
import { DHYAN_FAQ } from "@/lib/content";
import { getUpcoming, type Program } from "@/lib/cal";
import { dateRange } from "@/lib/format";
import { PHOTOS, waLink } from "@/lib/site";

export const metadata: Metadata = pageMeta("/siddharth-dhyan-yoga/");
export const revalidate = 900;

const FORMATS = [
  {
    mode: "Residential", icon: Home, photo: PHOTOS.ashramAvenue, alt: "The tree-lined avenue at the ashram",
    t: "Residential retreat", m: "3 Days, Offline", next: "Next retreat at Murthal",
    d: "At an ashram, away from your routine: sessions morning and evening, satsang, simple sattvic food and quiet between them. Stay and meals are arranged for you.",
  },
  {
    mode: "Online", icon: MonitorPlay, photo: PHOTOS.onlineSession, alt: "Joining a live online meditation session from home",
    t: "Online program", m: "6 Days, Online", next: "Next online program",
    d: "Two live Zoom sessions of 75 minutes every day for six days, guided by an acharya, from wherever you are.",
  },
];

const TECHNIQUES: [string, string][] = [
  ["Divine Sound (Surati)", "Listening inward until the mind's noise settles into one sound."],
  ["Samadhi", "Resting in that stillness without effort or expectation."],
  ["Divine Remembrance (Sumiran)", "Keeping the thread of it through an ordinary working day."],
];

const BENEFITS = [
  { icon: Target, t: "Productivity and inner peace", d: "Sharper focus, more creativity and a deep calm that stays with you through the working day." },
  { icon: CalendarHeart, t: "Meditation you can keep", d: "Simple, powerful techniques that fit into a daily routine, not just a retreat." },
  { icon: HeartHandshake, t: "Harmonious relationships", d: "Clearer communication and emotional intelligence, at home and at work." },
  { icon: Route, t: "The Eightfold path, lived", d: "Timeless wisdom applied to build a balanced, joyful life with less stress." },
  { icon: Fingerprint, t: "A closer bond with yourself", d: "Self-awareness that brings authenticity, inner peace and steady personal growth." },
  { icon: Moon, t: "Better sleep and vitality", d: "Less anxiety, deeper rest and more energy through daily mindfulness." },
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

/** The next six dates. At least the first three that can be booked here (online or Murthal) are always among them. */
function datesToShow(all: Program[]): Program[] {
  const bookable = all.filter((p) => p.booking_url).slice(0, 3);
  const others = all.filter((p) => !bookable.includes(p)).slice(0, 6 - bookable.length);
  return all.filter((p) => bookable.includes(p) || others.includes(p));
}

export default async function DhyanPage() {
  const { programs, today } = await getUpcoming(180);
  const all = programs.filter((p) => /siddh?arth\s+dhyan\s+yog/i.test(p.title) && p.start_date >= today);
  const dates = datesToShow(all);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: DHYAN_FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  const courseLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: "Siddharth Dhyan Yoga",
    description: SEO["/siddharth-dhyan-yoga/"].description,
    url: `${SITE_URL}/siddharth-dhyan-yoga/`,
    provider: { "@id": `${SITE_URL}/#organization` },
    educationalLevel: "Beginner",
    hasCourseInstance: dates.map((p) => ({
      "@type": "CourseInstance",
      courseMode: p.mode === "Online" ? "Online" : "Onsite",
      startDate: p.start_date,
      endDate: p.end_date,
      url: `${SITE_URL}/upcoming-program/${p.slug}/`,
      ...(p.mode === "Online" ? {} : { location: { "@type": "Place", name: p.venue, address: p.venue_address || p.venue } }),
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson([courseLd, faqLd])} />
      <section className="relative overflow-hidden bg-night pb-36 pt-10 text-white">
        {/* On phones and tablets the photo sits above the text; from lg it fills the right of the header. */}
        <div className="absolute inset-x-0 top-24 h-[330px] md:h-[440px] lg:bottom-0 lg:left-auto lg:top-0 lg:h-auto lg:w-[68%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.dhyanSeeker} alt="" className="h-full w-full object-cover object-[52%_25%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-transparent via-45% to-night lg:bg-gradient-to-r lg:from-night lg:via-night/45 lg:via-35% lg:to-night/10" />
        </div>
        <div className="wrap relative">
          <Crumbs items={[{ label: "Programs", href: "/upcoming-program/" }, { label: "Siddharth Dhyan Yoga" }]} light />
          <div className="rise max-w-xl pt-64 md:pt-96 lg:pb-6 lg:pt-8">
            <Eyebrow light>Level 1 of the Sahaj Yoga path</Eyebrow>
            <h1 className="mb-5 !text-white" style={{ fontSize: "clamp(2.4rem, 5vw, 3.8rem)" }}>
              Siddharth Dhyan Yoga
            </h1>
            <p className="mb-8 text-lg text-white/90">
              The first step, and the one that changes the most. In three days you learn to meditate properly — and the stress, the strain in your relationships and the dullness you have been carrying begin to loosen their hold.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#dates" className="btn btn-sun">
                See the dates <ArrowRight size={18} />
              </a>
              <a href={waLink("Namaste, please tell me about Siddharth Dhyan Yoga.")} target="_blank" rel="noopener" className="btn btn-ghost-light">
                <WhatsappIcon /> Ask on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <Section className="!pt-0">
        <div className="relative z-10 -mt-20 grid gap-6 lg:grid-cols-2">
          {FORMATS.map(({ mode, icon: Icon, photo, alt, t, m, next, d }) => {
            const p = all.find((x) => x.mode === mode && x.booking_url);
            return (
              <article key={mode} className="grid overflow-hidden rounded-lg bg-white shadow-soft sm:grid-cols-[38%_1fr]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo} alt={alt} className="h-44 w-full object-cover sm:h-full" />
                <div className="flex flex-col p-6">
                  <p className="mb-1 flex items-center gap-2 font-head text-sm font-bold text-forest">
                    <Icon size={17} /> <span>{m}</span>
                  </p>
                  <h2 className="mb-2 text-2xl">{t}</h2>
                  <p className="mb-5 text-[0.98rem] text-muted">{d}</p>
                  {p && (
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-line pt-4">
                      <div>
                        <p className="text-sm text-muted">{next}</p>
                        <p className="font-head font-bold">{dateRange(p.start_date, p.end_date)}</p>
                      </div>
                      <BookButton program={toBookable(p)} className="btn btn-leaf btn-sm">
                        Book <ArrowUpRight size={15} />
                      </BookButton>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-20 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <Eyebrow>What is taught</Eyebrow>
            <h2 className="h2 mb-5">The Eightfold path of the Buddha, made practical</h2>
            <p className="lead">
              Siddharth Dhyan Yoga carries the Buddha&apos;s Eightfold path out of the scriptures and into practice: each of the eight is something you do, not something you believe.
            </p>
          </div>
          <PathWheel className="mx-auto w-full max-w-[480px]" />
        </div>
      </Section>

      <Section tone="night">
        <h2 className="h2 mb-12 max-w-2xl !text-white">Three techniques are given, and they stay with you for life</h2>
        <ul className="grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/20">
          {TECHNIQUES.map(([t, d], i) => (
            <li key={t} className="flex items-start gap-5 md:block md:px-8 md:first:pl-0 md:last:pr-0">
              {/* Zoomed in so that the seeker keeps one size and a ring is added with each technique. */}
              <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden md:-ml-1 md:mb-4 md:h-32 md:w-32">
                <Seeker stage={i + 1} tone="text-white" className="w-[175%] max-w-none" />
              </span>
              <div>
                <h3 className="mb-2 text-xl !text-sun">{t}</h3>
                <p className="text-white/90">{d}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-12 text-sm text-white/80">
          Neo-Sannyas initiation is offered to those who ask for it — never required, and never a condition for learning.
        </p>
      </Section>

      <Section tone="white">
        <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1fr] lg:gap-16">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.dhyanHall} alt="A seeker in meditation during a program" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover object-[50%_60%] lg:aspect-square" />
          <div>
            <Eyebrow>Why seekers come</Eyebrow>
            <h2 className="h2 mb-7">What changes</h2>
            <div className="text-[1.05rem]">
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
          </div>
        </div>
      </Section>

      <Section tone="cream">
        <SectionHead
          eyebrow="Benefits"
          title="Why choose Siddharth Dhyan Yoga"
          lead="More than a meditation class, it is a way of living: mindfulness, emotional mastery and practical wisdom you carry into work and family life."
        />
        <ul className="grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map(({ icon: Icon, t, d }) => (
            <li key={t} className="border-t-2 border-sun pt-5">
              <h3 className="mb-2 flex items-center gap-2.5 text-lg">
                <Icon size={22} className="shrink-0 text-forest" /> <span>{t}</span>
              </h3>
              <p className="text-muted">{d}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
          <div>
            <SectionHead eyebrow="Who it is for" title="Who can benefit from Siddharth Dhyan Yoga" />
            <ul className="divide-y divide-gold/50">
              {WHO.map(({ icon: Icon, t, d }) => (
                <li key={t} className="flex gap-5 py-6 first:pt-0 last:pb-0">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-forest text-white">
                    <Icon size={22} />
                  </span>
                  <div>
                    <h3 className="mb-1.5 text-xl">{t}</h3>
                    <p className="text-muted">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <aside className="self-start overflow-hidden rounded-lg bg-white shadow-soft">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTOS.guruSmiling} alt="Samarthguru Siddharth Aulia" loading="lazy" className="aspect-[3/2] w-full object-cover object-[50%_20%]" />
            <div className="p-7">
              <Eyebrow>Designed by</Eyebrow>
              <h2 className="mb-3 text-2xl text-forest">A program by Samarthguru Siddharth Aulia</h2>
              <p className="text-muted">
                Samarthguru Siddharth Aulia is a spiritual master, meditation teacher and author. His teaching joins ancient spiritual traditions
                with practical self-development, and more than 50,000 people have taken this first step with him.{" "}
                <Link href="/samarthguru-siddharth-aulia/" className="font-semibold text-forest">
                  About Samarthguru
                </Link>
              </p>
            </div>
          </aside>
        </div>
      </Section>

      <Section tone="sun">
        <h2 className="h2 mb-10 !text-night">What participants say</h2>
        <div className="grid gap-10 md:grid-cols-3 md:gap-12">
          {VOICES.map(([q, n]) => (
            <figure key={n} className="flex flex-col">
              <blockquote className="serif mb-5 text-2xl leading-snug text-ink">&ldquo;{q}&rdquo;</blockquote>
              <figcaption className="mt-auto border-t border-night/30 pt-3 font-head font-bold text-night">{n}</figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section id="dates" className="scroll-mt-20">
        <SectionHead eyebrow="Upcoming" title="Next Dhyan Yoga dates" />
        {dates.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {dates.map((p) => (
              <ProgramTile key={p.code} p={p} today={today} />
            ))}
          </div>
        ) : (
          <p className="text-muted">New dates are being scheduled — ask us and we will tell you the next one.</p>
        )}
        <CtaStrip ask="Ask for dates" askText="Namaste, please share the next Siddharth Dhyan Yoga dates." />
      </Section>

      <Section tone="cream">
        <div className="grid gap-10 lg:grid-cols-[0.6fr_1fr] lg:gap-16">
          <div>
            <Eyebrow>Before you ask</Eyebrow>
            <h2 className="h2 mb-7">Questions seekers ask</h2>
            <Link href="/samarthguru-sahaj-yoga/" className="btn btn-ghost">
              See all 28 levels <ArrowRight size={18} />
            </Link>
          </div>
          <FaqList items={DHYAN_FAQ} />
        </div>
      </Section>
    </>
  );
}
