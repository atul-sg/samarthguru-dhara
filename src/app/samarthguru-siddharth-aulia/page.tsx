import type { Metadata } from "next";
import { SITE_URL, ldJson, pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Crumbs, Eyebrow } from "@/components/ui";
import { PHOTOS } from "@/lib/site";

export const metadata: Metadata = pageMeta("/samarthguru-siddharth-aulia/");

const TIMELINE = [
  ["1980", "Initiated by Osho as Swami Anand Siddharth; meets Sufi Baba Shah Qalandar of Giridih, who later names him his successor with the title ‘Aulia’."],
  ["11 Dec 1988", "Experiences Satori, and founds the Indian Institute of Yoga and Management."],
  ["13 Jan 1997", "Receives Omkar Diksha from Guru Nanak Dev Ji’s divine form."],
  ["5 Mar 1997", "Attains Enlightenment, now celebrated as Samarthguru Dhara Day."],
  ["Today", "Continues the Guru–Shishya Parampara through Samarthguru Dhara, guiding seekers to Enlightenment and beyond."],
];

const CAREER = [
  ["School", "Netarhat Residential School, Jharkhand."],
  ["Higher studies", "M.Sc., AISM and Ph.D. from the Indian School of Mines (ISM), Dhanbad."],
  ["Science", "Lecturer, researcher and author in Geology. His book Koyle Ki Gaveshna won the Indira Gandhi Award in 1984."],
  ["Management", "Senior Executive Course at Manchester Business School, UK (1991), and General Manager of Coal India Ltd. until 2002."],
];

const PROFILE_LD = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${SITE_URL}/samarthguru-siddharth-aulia/`,
  mainEntity: { "@id": `${SITE_URL}/samarthguru-siddharth-aulia/#person` },
};

export default function GuruPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(PROFILE_LD)} />
      <section className="relative border-b border-gold bg-cream pb-14 pt-10">
        <div className="wrap">
          <Crumbs items={[{ label: "Samarthguru" }]} />
          <div className="grid items-center gap-12 md:grid-cols-[1.2fr_0.8fr]">
            <div className="rise">
              <Eyebrow>A living Enlightened Master</Eyebrow>
              <h1 className="mb-5 text-forest" style={{ fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)" }}>
                Samarthguru Siddharth Aulia
              </h1>
              <div className="grid gap-4 text-[1.08rem] text-muted">
                <p>
                  Born Virendra Kumar Singh, 23rd September 1942, Karma, Bihar, he had a brilliant academic and professional career before
                  beginning his spiritual mission.
                </p>
                <p>
                  His spiritual search started early under the guidance of Janki Baba, and later through Masters like Osho, Sufi Baba Shah
                  Qalandar and Guru Nanak Dev Ji. He has established Dhams in Murthal (Haryana), Madhopur (Punjab) and Karma (Bihar).
                </p>
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTOS.portrait} alt="Samarthguru Siddharth Aulia" className="w-full rounded-t-[999px] rounded-b-lg object-cover" />
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Eyebrow>Before the mission</Eyebrow>
            <h2 className="h2">Education and career</h2>
          </div>
          <dl className="grid gap-px overflow-hidden rounded-lg bg-line shadow-soft">
            {CAREER.map(([k, v]) => (
              <div key={k} className="grid gap-1 bg-white p-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="font-head font-bold text-forest">{k}</dt>
                <dd className="text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="section bg-night text-white">
        <div className="wrap grid items-start gap-14 lg:grid-cols-[1fr_1.2fr]">
          <div className="lg:sticky lg:top-32">
            <Eyebrow light>Journey to Enlightenment</Eyebrow>
            <h2 className="h2 mb-6 !text-white">From scientist to Master</h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTOS.sage} alt="Samarthguru in satsang" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" />
          </div>
          <div>
            <ol className="relative grid gap-8 border-l border-sun/50 pl-8">
              {TIMELINE.map(([when, what]) => (
                <li key={when} className="relative">
                  <span className="absolute -left-[41px] top-1.5 h-4 w-4 rounded-full border-2 border-sun bg-night" />
                  <b className="font-head text-xl text-sun">{when}</b>
                  <p className="mt-1 text-white/85">{what}</p>
                </li>
              ))}
            </ol>
            <blockquote className="serif mt-12 border-l border-gold pl-6 text-[clamp(1.5rem,2.6vw,2.1rem)] leading-snug">
              “The most beautiful place is inside you — your soul, your real self. Don’t you want to experience that?”
              <footer className="mt-3 font-body text-base not-italic text-white/70">Samarthguru Siddharth Aulia</footer>
            </blockquote>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link href="/siddharth-dhyan-yoga/" className="btn btn-sun">
                Begin with Dhyan Yoga <ArrowRight size={18} />
              </Link>
              <Link href="/podcasts/" className="btn btn-ghost-light">
                Watch his podcasts
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
