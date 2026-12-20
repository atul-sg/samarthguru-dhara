import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, Home, MonitorPlay } from "lucide-react";
import { CtaStrip, Eyebrow, FaqList, PageHead, Section, SectionHead, Ticks } from "@/components/ui";
import { DHYAN_FAQ } from "@/lib/content";
import { getUpcoming } from "@/lib/cal";
import { dateRange } from "@/lib/format";
import { programImage } from "@/lib/program-images";
import { PHOTOS } from "@/lib/site";

export const metadata: Metadata = pageMeta("/siddharth-dhyan-yoga/");
export const revalidate = 900;

export default async function DhyanPage() {
  const { programs, today } = await getUpcoming(180);
  const dates = programs.filter((p) => /siddh?arth\s+dhyan\s+yog/i.test(p.title) && p.start_date >= today).slice(0, 6);
  return (
    <>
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
