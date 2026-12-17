import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, CreditCard, Languages, MessageCircleHeart, Search, Sparkles, Video } from "lucide-react";
import { FaqList } from "@/components/ui";
import GuideBooking from "@/components/GuideBooking";
import { FEES, GUIDE_FAQ, getGuides } from "@/lib/guides";
import { PHOTOS } from "@/lib/site";

/**
 * A second design of the Spiritual Guide page, for the owner to compare with /spiritual-guide/
 * (asked for on 2026-12-17). Same guides, booking form and payment; only the look differs.
 * Kept out of search engines until one of the two is chosen.
 */
export const metadata: Metadata = {
  title: "Spiritual Guide: 1-to-1 Consultation with an Acharya",
  robots: { index: false, follow: false },
  alternates: { canonical: "/spiritual-guide/" },
};
export const revalidate = 600;

const STEPS = [
  { icon: Search, title: "Tell us who you are", text: "Your mobile or diary number fills in your member details." },
  { icon: CalendarDays, title: "Choose your hour", text: "Pick an Acharya, a date and a free hour, in India time." },
  { icon: CreditCard, title: "Offer the contribution", text: "Pay online by card, UPI or net banking. Your hour is then booked." },
  { icon: Video, title: "Meet on Zoom", text: "The team sends the Zoom link. Join a few minutes early, from a quiet place." },
];

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default async function SpiritualGuideV2({ searchParams }: { searchParams: Promise<{ guide?: string }> }) {
  const guides = await getGuides();
  const { guide } = await searchParams;
  const initial = guides.find((g) => g.slug === guide || String(g.id) === guide)?.id;

  return (
    <>
      {/* Hero: full-bleed photo under a deep green veil */}
      <section className="relative isolate overflow-hidden bg-night text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTOS.candle} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/85 to-night/30" />
        <div className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-sun/20 blur-3xl" />
        <div className="wrap py-20 md:py-28">
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-white/70">
            <Link href="/" className="!text-white/70 hover:!text-white">Home</Link> <span className="mx-1.5">/</span> Spiritual Guide
          </nav>
          <div className="max-w-2xl">
            <p className="serif mb-4 text-2xl text-sun">One-to-one guidance on your practice</p>
            <h1 className="!text-white" style={{ fontSize: "clamp(2.6rem, 6vw, 4.8rem)", letterSpacing: "-0.02em" }}>
              An hour alone with an Acharya
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">
              Talk through what you are finding hard in your practice or in a program you have attended, or see how well your practice
              is going, with a senior Acharya chosen by Samarthguru.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#book" className="btn btn-sun">Book your hour</a>
              <a href="#acharyas" className="btn btn-ghost-light">Meet the Acharyas</a>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80">
              <li className="flex items-center gap-2"><Video size={16} className="text-sun" /> 1 hour on Zoom</li>
              <li className="flex items-center gap-2"><MessageCircleHeart size={16} className="text-sun" /> Just you and the Acharya</li>
              <li className="flex items-center gap-2"><Languages size={16} className="text-sun" /> Hindi or English</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Samarthguru's choice, as a quiet centred statement */}
      <section className="bg-cream-soft py-20">
        <div className="wrap">
          <div className="mx-auto max-w-3xl text-center">
            <Sparkles className="mx-auto mb-5 text-gold" size={30} strokeWidth={1.5} />
            <p className="serif text-[1.7rem] leading-snug text-night md:text-[2.1rem]">
              Samarthguru himself has personally chosen three of his most senior Acharyas to conduct these consultations on his behalf.
            </p>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
              They remain under his constant guidance to ensure that every seeker progresses well on their spiritual journey.
            </p>
            <div className="mx-auto mt-8 h-px w-24 bg-gold" />
          </div>
        </div>
      </section>

      {/* The Acharyas: portraits in gold rings */}
      <section id="acharyas" className="scroll-mt-24 bg-white py-20">
        <div className="wrap">
          <div className="mb-14 text-center">
            <p className="eyebrow">Chosen by Samarthguru</p>
            <h2 className="h2">The Acharyas who guide you</h2>
          </div>
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((g) => (
              <article key={g.slug} className="group text-center">
                <div className="relative mx-auto h-56 w-56">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-sun via-gold to-forest p-[3px] transition duration-500 group-hover:rotate-12">
                    <div className="h-full w-full rounded-full bg-white" />
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={g.photo}
                    alt={g.name}
                    loading="lazy"
                    className="absolute inset-[8px] h-[calc(100%-16px)] w-[calc(100%-16px)] rounded-full object-cover object-top shadow-soft"
                  />
                </div>
                <h3 className="mt-6 text-2xl text-forest">{g.name}</h3>
                <p className="serif text-lg text-muted">{g.title}</p>
                {g.bio && <p className="mx-auto mt-3 max-w-xs text-[0.95rem] text-muted">{g.bio}</p>}
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {g.languages.map((l) => (
                    <span key={l} className="pill !bg-cream-soft !text-night">{l}</span>
                  ))}
                </div>
                {g.bookable && (
                  <a href={`?guide=${g.slug}#book`} className="btn btn-ghost btn-sm mt-5">
                    Book with {g.name}
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works: a four-step path, then the contribution */}
      <section className="bg-mist py-20">
        <div className="wrap">
          <div className="mb-14 text-center">
            <p className="eyebrow">How it works</p>
            <h2 className="h2">One hour, online, just for you</h2>
          </div>
          <ol className="relative grid gap-8 md:grid-cols-4">
            <div aria-hidden className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-gradient-to-r from-transparent via-gold to-transparent md:block" />
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative text-center">
                <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full bg-white text-forest shadow-soft ring-1 ring-gold/40">
                  <Icon size={24} />
                  <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-sun font-head text-xs font-bold text-ink">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-5 text-lg">{title}</h3>
                <p className="mx-auto mt-2 max-w-[15rem] text-[0.95rem] text-muted">{text}</p>
              </li>
            ))}
          </ol>

          <div className="mx-auto mt-16 grid max-w-3xl gap-6 sm:grid-cols-2">
            <div className="relative overflow-hidden rounded-lg bg-night p-8 text-white shadow-soft">
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sun/20" />
              <p className="serif text-xl text-sun">First consultation</p>
              <p className="mt-2 font-head text-4xl font-bold">
                {inr(FEES.new.INR)} <span className="text-xl font-semibold text-white/70">or ${FEES.new.USD}</span>
              </p>
              <p className="mt-3 text-sm text-white/75">Your first hour with any of the Acharyas.</p>
            </div>
            <div className="rounded-lg bg-white p-8 shadow-soft ring-1 ring-line">
              <p className="serif text-xl text-forest">Follow-up consultation</p>
              <p className="mt-2 font-head text-4xl font-bold text-ink">
                {inr(FEES.followup.INR)} <span className="text-xl font-semibold text-muted">or ${FEES.followup.USD}</span>
              </p>
              <p className="mt-3 text-sm text-muted">Each hour after your first, to keep your practice on track.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Booking, on a deep green band */}
      <section id="book" className="relative scroll-mt-24 overflow-hidden bg-night py-20">
        <div aria-hidden className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-forest/60 blur-3xl" />
        <div aria-hidden className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-sun/10 blur-3xl" />
        <div className="wrap relative">
          <div className="mb-10 text-center">
            <p className="serif mb-2 text-2xl text-sun">Book a consultation</p>
            <h2 className="h2 !text-white">Book your hour with an Acharya</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/75">Three short steps. Your hour is held for you as soon as the contribution is paid.</p>
          </div>
          <div className="mx-auto max-w-3xl rounded-2xl bg-cream-soft p-3 shadow-2xl ring-1 ring-sun/30 sm:p-5">
            <GuideBooking
              guides={guides.filter((g) => g.bookable).map((g) => ({ id: g.id, name: g.name, title: g.title, photo: g.photo, languages: g.languages }))}
              fees={FEES}
              initialGuide={initial}
            />
          </div>
        </div>
      </section>

      <section className="bg-cream-soft py-20">
        <div className="wrap">
          <div className="mb-10 text-center">
            <p className="eyebrow">Questions</p>
            <h2 className="h2">Before you book</h2>
          </div>
          <div className="mx-auto max-w-3xl">
            <FaqList items={GUIDE_FAQ} />
          </div>
        </div>
      </section>
    </>
  );
}
