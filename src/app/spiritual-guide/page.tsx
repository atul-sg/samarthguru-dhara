import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageHead, Section, SectionHead, FaqList, Ticks } from "@/components/ui";
import GuideBooking from "@/components/GuideBooking";
import { FEES, getGuides } from "@/lib/guides";
import { PHOTOS } from "@/lib/site";

export const metadata: Metadata = pageMeta("/spiritual-guide/");
export const revalidate = 600;

const FAQ: [string, string][] = [
  [
    "Who is a consultation for?",
    "For seekers who find it hard to understand or practise what they learnt in a program they have attended, and for those who simply want an Acharya to look at how their practice is going.",
  ],
  [
    "How does the session happen?",
    "It is a one-hour, one-to-one session on Zoom. You offer the contribution online when you book (cards, UPI and net banking), and the team sends the Zoom link to your registered mobile and email.",
  ],
  [
    "What is the contribution?",
    `₹${FEES.new.INR.toLocaleString("en-IN")} or $${FEES.new.USD} for your first consultation, and ₹${FEES.followup.INR.toLocaleString("en-IN")} or $${FEES.followup.USD} for each follow-up.`,
  ],
  [
    "I don't know my diary number.",
    "Use the mobile number you registered with. If we can't find you, you can still book by typing your name, email and mobile.",
  ],
];

export default async function SpiritualGuidePage({ searchParams }: { searchParams: Promise<{ guide?: string }> }) {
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
          <p>
            An hour alone with a senior Acharya, on Zoom, to talk through what you are finding hard in your practice or in a program you
            have attended, or to see how well your practice is going.
          </p>
        }
        image={PHOTOS.candle}
        imageAlt="A seeker in meditation"
      />

      <Section>
        <SectionHead
          eyebrow="Chosen by Samarthguru"
          title="The Acharyas who guide you"
          lead="Samarthguru himself has personally chosen three of his most senior Acharyas to conduct these consultations on his behalf. They remain under his constant guidance to ensure that every seeker progresses well on their spiritual journey."
          center
        />
        <div className="grid gap-8 md:grid-cols-3">
          {guides.map((g) => (
            <article key={g.slug} className="card overflow-hidden text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.photo} alt={g.name} loading="lazy" className="aspect-[5/6] w-full object-cover" />
              <div className="p-6">
                <h3 className="text-2xl text-forest">{g.name}</h3>
                <p className="serif text-muted">{g.title}</p>
                {g.bio && <p className="mt-3 text-[0.95rem] text-muted">{g.bio}</p>}
                <p className="mt-3 text-sm text-muted">Speaks {g.languages.join(", ")}</p>
                {g.bookable && (
                  <a href={`?guide=${g.slug}#book`} className="btn btn-leaf btn-sm mt-4">
                    Book with {g.name}
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section tone="cream">
        <SectionHead eyebrow="How it works" title="One hour, online, just for you" center />
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-2">
          <div>
            <Ticks
              items={[
                "Enter your mobile or diary number and we fill in your member details.",
                "Choose an Acharya, a date and a free hour (India time).",
                "Offer the contribution online; your hour is booked as soon as it is paid.",
                "The team sends you the Zoom link.",
                "Join from a quiet place, a few minutes early.",
              ]}
            />
          </div>
          <div className="grid content-start gap-4">
            <div className="rounded-lg bg-white p-6 shadow-soft">
              <p className="eyebrow">First consultation</p>
              <p className="font-head text-3xl font-bold text-forest">
                ₹{FEES.new.INR.toLocaleString("en-IN")} <span className="text-xl text-muted">or ${FEES.new.USD}</span>
              </p>
            </div>
            <div className="rounded-lg bg-white p-6 shadow-soft">
              <p className="eyebrow">Follow-up consultation</p>
              <p className="font-head text-3xl font-bold text-forest">
                ₹{FEES.followup.INR.toLocaleString("en-IN")} <span className="text-xl text-muted">or ${FEES.followup.USD}</span>
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section id="book" className="scroll-mt-24">
        <SectionHead eyebrow="Book a consultation" title="Book your hour with an Acharya" center />
        <div className="mx-auto max-w-3xl">
          <GuideBooking
            guides={guides.filter((g) => g.bookable).map((g) => ({ id: g.id, name: g.name, title: g.title, photo: g.photo, languages: g.languages }))}
            fees={FEES}
            initialGuide={initial}
          />
        </div>
      </Section>

      <Section tone="mist">
        <SectionHead eyebrow="Questions" title="Before you book" center />
        <div className="mx-auto max-w-3xl">
          <FaqList items={FAQ} />
        </div>
      </Section>
    </>
  );
}
