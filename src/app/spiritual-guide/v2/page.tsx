import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Band, Eyebrow, FaqList, PageHead, Section, SectionHead } from "@/components/ui";
import { WhatsappIcon } from "@/components/SocialIcons";
import GuideBooking from "@/components/GuideBooking";
import { FEES, GUIDE_FAQ, getGuides } from "@/lib/guides";
import { PHOTOS, waLink } from "@/lib/site";

/**
 * A second design of the Spiritual Guide page, for the owner to compare with /spiritual-guide/
 * (asked for on 2026-12-17), built only from the site's own building blocks (as on About us) so it
 * matches the rest of the website. Same guides, booking form and payment.
 * Kept out of search engines until one of the two is chosen.
 */
export const metadata: Metadata = {
  title: "Spiritual Guide: 1-to-1 Consultation with an Acharya",
  robots: { index: false, follow: false },
  alternates: { canonical: "/spiritual-guide/" },
};
export const revalidate = 600;

const STEPS: [string, string][] = [
  ["Tell us who you are", "Your mobile or diary number fills in your member details."],
  ["Choose your hour", "Pick an Acharya, a date and a free hour, in India time."],
  ["Offer the contribution", "Pay online by card, UPI or net banking. Your hour is then booked."],
  ["Meet on Zoom", "The team sends the Zoom link. Join a few minutes early, from a quiet place."],
];

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default async function SpiritualGuideV2({ searchParams }: { searchParams: Promise<{ guide?: string }> }) {
  const guides = await getGuides();
  const { guide } = await searchParams;
  const initial = guides.find((g) => g.slug === guide || String(g.id) === guide)?.id;

  return (
    <>
      <PageHead
        crumbs={[{ label: "Spiritual Guide" }]}
        eyebrow="One-to-one guidance on your practice"
        title="Spiritual Guide"
        lead={
          <>
            <p>
              An hour alone with a senior Acharya, on Zoom, to talk through what you are finding hard in your practice or in a program you
              have attended, or to see how well your practice is going.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#book" className="btn btn-leaf">
                Book your hour <ArrowRight size={18} />
              </a>
              <a href="#acharyas" className="btn btn-ghost">
                Meet the Acharyas
              </a>
            </div>
          </>
        }
        image={PHOTOS.candle}
        imageAlt="A seeker in meditation"
      />

      <Section>
        <div className="grid grid-cols-2 gap-7 rounded-[22px] bg-sun p-10 md:grid-cols-4">
          {[
            ["1 hour", "one-to-one on Zoom"],
            ["3", "senior Acharyas"],
            [inr(FEES.new.INR), `first consultation ($${FEES.new.USD})`],
            [inr(FEES.followup.INR), `each follow-up ($${FEES.followup.USD})`],
          ].map(([n, l]) => (
            <div key={l}>
              <b className="block font-head text-[clamp(2rem,3.6vw,2.9rem)] leading-none text-forest">{n}</b>
              <span className="text-ink/80">{l}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="cream" id="acharyas" className="scroll-mt-24">
        <SectionHead
          eyebrow="Chosen by Samarthguru"
          title="The Acharyas who guide you"
          lead="Samarthguru himself has personally chosen three of his most senior Acharyas to conduct these consultations on his behalf."
          center
        />
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((g) => (
            <article key={g.slug} className="text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={g.photo}
                alt={g.name}
                loading="lazy"
                className="mx-auto aspect-[4/5] w-full max-w-[300px] rounded-b-lg rounded-t-[999px] bg-white/40 object-cover object-top shadow-soft"
              />
              <h3 className="mt-6 text-2xl text-forest">{g.name}</h3>
              <p className="serif text-lg text-muted">{g.title}</p>
              {g.bio && <p className="mx-auto mt-3 max-w-xs text-[0.95rem] text-muted">{g.bio}</p>}
              <p className="mt-2 text-sm text-muted">Speaks {g.languages.join(", ")}</p>
              {g.bookable && (
                <a href={`?guide=${g.slug}#book`} className="btn btn-forest btn-sm mt-5">
                  Book with {g.name}
                </a>
              )}
            </article>
          ))}
        </div>
      </Section>

      <Band image={PHOTOS.flame}>
        <Eyebrow light>Under his guidance</Eyebrow>
        <h2 className="h2 mb-4">Every seeker, carefully guided</h2>
        <p className="text-lg text-white/85">
          The Acharyas remain under Samarthguru&apos;s constant guidance to ensure that every seeker progresses well on their spiritual
          journey.
        </p>
      </Band>

      <Section tone="mist">
        <SectionHead eyebrow="How it works" title="One hour, online, just for you" center />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <div key={t} className="rounded-lg bg-white p-6 shadow-soft">
              <i className="serif mb-1 block text-4xl text-gold">{i + 1}</i>
              <h3 className="mb-1 text-lg text-forest">{t}</h3>
              <p className="text-muted">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="book" className="scroll-mt-24">
        <SectionHead
          eyebrow="Book a consultation"
          title="Book your hour with an Acharya"
          lead="Three short steps. Your hour is booked as soon as the contribution is paid."
          center
        />
        <div className="mx-auto max-w-3xl">
          <GuideBooking
            guides={guides.filter((g) => g.bookable).map((g) => ({ id: g.id, name: g.name, title: g.title, photo: g.photo, languages: g.languages }))}
            fees={FEES}
            initialGuide={initial}
          />
        </div>
      </Section>

      <Section tone="cream">
        <SectionHead eyebrow="Questions" title="Before you book" center />
        <div className="mx-auto max-w-3xl">
          <FaqList items={GUIDE_FAQ} />
          <div className="mt-8 flex justify-center">
            <a href={waLink("Namaste, I have a question about a Spiritual Guide consultation.")} target="_blank" rel="noopener" className="btn btn-ghost">
              <WhatsappIcon /> Ask us on WhatsApp
            </a>
          </div>
        </div>
      </Section>
    </>
  );
}
