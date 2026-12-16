import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Band, CtaStrip, Eyebrow, PageHead, Section, SectionHead } from "@/components/ui";
import { PHOTOS, waLink } from "@/lib/site";

export const metadata: Metadata = pageMeta("/siddharth-yogapeeth/");

export default function YogapeethPage() {
  return (
    <>
      <PageHead
        crumbs={[{ label: "Programs", href: "/upcoming-program/" }, { label: "Siddharth Yogapeeth" }]}
        eyebrow="Yoga Alliance registered"
        title="Siddharth Yogapeeth"
        lead="Our school of yoga: a Yoga Alliance RYT-200 teacher training — online or residential at Anand Dham, Madhopur — and shorter AYUSH-linked online courses for those who want to deepen their own practice."
      />
      <Section>
        <div className="grid items-start gap-14 md:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.yogaClass} alt="A yoga class at the ashram" loading="lazy" className="aspect-[4/5] w-full rounded-lg object-cover shadow-soft" />
          <div>
            <Eyebrow>Teacher training</Eyebrow>
            <h2 className="h2 mb-5">RYT-200: become a yoga teacher</h2>
            <div className="grid gap-4 text-[1.05rem] text-muted">
              <p>
                The 200-hour training registered with Yoga Alliance covers asana, pranayama, anatomy, yoga philosophy, teaching methodology
                and practice teaching. On completion you can register as an RYT-200 teacher and teach anywhere in the world.
              </p>
              <p>
                Study it online with live classes, or come and live it at Anand Dham, Madhopur in the Himalayan foothills, where the day
                begins before sunrise and ends with satsang.
              </p>
            </div>
            <dl className="mt-7 grid gap-px overflow-hidden rounded-lg bg-line shadow-soft sm:grid-cols-2">
              {[
                ["Course fee", "₹60,000"],
                ["Residential stay (Madhopur)", "₹75,000 – ₹95,000 by room"],
                ["Early bird", "10% off for the first 30 seats"],
                ["Certification", "Yoga Alliance RYT-200"],
              ].map(([k, v]) => (
                <div key={k} className="bg-white p-5">
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd className="font-head text-lg font-bold text-forest">{v}</dd>
                </div>
              ))}
            </dl>
            <CtaStrip ask="Ask about RYT-200" askText="Namaste, I would like to know about the RYT-200 teacher training." />
          </div>
        </div>
      </Section>
      <Section tone="cream">
        <SectionHead
          eyebrow="Shorter courses"
          title="AYUSH-linked online courses"
          lead="For a steady home practice, or as preparation for the RYT-200 — all taught online, in line with AYUSH guidance."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {[
            ["6-day course", "A short, complete introduction: the core asanas, pranayama and a practice you can keep after the week ends."],
            ["60-day course", "Two months of guided practice with correction — enough time for the body to change and the habit to hold."],
            ["90-day course", "The deepest of the three: asana, pranayama, yogic diet and philosophy, and a firm base for teacher training."],
          ].map(([t, d]) => (
            <div key={t} className="flex flex-col rounded-lg bg-white p-7 shadow-soft">
              <span className="pill mb-3 !bg-sky-100 !text-sky-800">Online</span>
              <h3 className="mb-2 text-xl">{t}</h3>
              <p className="mb-5 flex-1 text-muted">{d}</p>
              <a href={waLink(`Namaste, please share the next dates for the ${t} yoga course.`)} target="_blank" rel="noopener" className="btn btn-ghost btn-sm w-fit">
                Ask for dates
              </a>
            </div>
          ))}
        </div>
      </Section>
      <Band image={PHOTOS.mountain}>
        <Eyebrow light>Anand Dham, Madhopur</Eyebrow>
        <h2 className="h2 mb-4">Train where the mountains begin</h2>
        <p className="mb-7 text-lg text-white/85">
          Residential trainees stay on campus with sattvic meals; rooms range from shared to private, ₹75,000 to ₹95,000 for the full
          training period. The first 30 registrations each batch receive 10% off.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/upcoming-program/" className="btn btn-sun">
            Register for a program
          </Link>
          <Link href="/ashrams/" className="btn btn-ghost-light">
            About the ashram
          </Link>
        </div>
      </Band>
    </>
  );
}
