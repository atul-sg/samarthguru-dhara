import type { Metadata } from "next";
import { ldJson, pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Band, CtaStrip, Eyebrow, FaqList, PageHead, Section, SectionHead, Ticks } from "@/components/ui";
import { PHOTOS, waLink } from "@/lib/site";

export const metadata: Metadata = pageMeta("/siddharth-yogapeeth/");

const CURRICULUM = [
  "Hatha Yoga and Vinyasa flow, including advanced asana practice",
  "Yoga philosophy: Patanjali, the Bhagavad Gita and the Upanishads",
  "Anatomy and physiology for yoga teachers",
  "Holistic health sciences",
  "Teaching methodology and supervised practice teaching",
  "Mudra healing and energy work",
  "Yoga Nidra and restorative practice",
  "Karma Yoga, Bhakti Yoga and Gyan Yoga",
  "The business of yoga, and ethics for teachers",
];

const AYUSH_COURSES: [string, string, string][] = [
  ["Yoga Course 1: Foundation", "6 days (15 days online)", "The basics of yoga, equivalent to the Yoga Volunteer Certificate. It is the first part of the path to the AYUSH Yoga Instructor course."],
  ["Yoga Course 2: Certificate", "60 days online", "Advanced practice, equivalent to Yoga Protocol Instructor. The second part of the path, approved by the AYUSH department, Government of India."],
  ["Yoga Course 3: Teacher", "90 days online", "Become a yoga teacher. Equivalent to the AYUSH Yoga Wellness Instructor course and approved by the AYUSH department, Government of India."],
];

const WHY = [
  "Guidance inspired by an enlightened master, Samarthguru Siddharth Aulia, whose teaching shapes the curriculum.",
  "An authentic lineage: a unit of Samarthguru Dhara, devoted to the purest forms of yoga and meditation.",
  "Courses registered with the Ministry of AYUSH, Government of India, and a Yoga Alliance RYT-200 certificate.",
  "Experienced yoga acharyas who stay with you through the whole training.",
  "Holistic growth: mental clarity, emotional balance and spiritual awakening, not only fitness.",
];

const FAQ: [string, string][] = [
  ["What is Siddharth Yogapeeth?", "The yoga school of Samarthguru Dhara, teaching authentic yogic practice under the guidance of Samarthguru Siddharth Aulia. Its courses are registered with the Ministry of AYUSH, Government of India."],
  ["Are the courses internationally recognised?", "Yes. The courses are registered with the Ministry of AYUSH, and the 200-hour teacher training is approved by Yoga Alliance, so graduates can register as RYT-200 teachers worldwide."],
  ["Who can join, and do I need experience?", "Everyone can join. Foundation courses are for complete beginners, and the certificate, teacher and RYT-200 courses are for those who want to go deeper or teach."],
  ["Where is the residential training held?", "At Samarthguru Anand Dham, Madhopur, Punjab, on the banks of the River Ravi, 18 km from Pathankot in the Himalayan foothills."],
  ["Is accommodation provided for residential courses?", "Yes. Clean, comfortable rooms (four-bedded, two-bedded or single) with sattvic vegetarian meals, local travel and pick-up from Pathankot station or Amritsar airport."],
  ["Is the yoga taught here religious?", "No. Yoga is taught as a science of body, breath and mind, open to people of every faith and of none."],
  ["What is Samarthguru Siddharth Aulia's role?", "He is the guiding force of Siddharth Yogapeeth. His teaching shapes the curriculum, the teaching method and the spirit of the training."],
  ["How do I register?", "Send us an enquiry or a WhatsApp message and we will share the next batch dates, fees and the registration form."],
];

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

export default function YogapeethPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(FAQ_LD)} />
      <PageHead
        crumbs={[{ label: "Programs", href: "/upcoming-program/" }, { label: "Siddharth Yogapeeth" }]}
        eyebrow="Yoga Alliance registered"
        title="Siddharth Yogapeeth"
        lead="Our school of yoga: a Yoga Alliance RYT-200 teacher training — online or residential at Anand Dham, Madhopur — and shorter AYUSH-linked online courses for those who want to deepen their own practice."
      />
      <Section tone="cream">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow>Our mission</Eyebrow>
          <h2 className="h2 mb-5">Your gateway to a 100-year healthy life</h2>
          <p className="text-[1.05rem] text-muted">
            Siddharth Yogapeeth is more than a yoga school. It is a unit of Samarthguru Dhara and carries forward our founder&apos;s
            vision: to give everyone a blueprint for a hundred years of healthy, blissful living. Its courses are registered with the
            Ministry of AYUSH, Government of India, and the teacher training is approved by Yoga Alliance.
          </p>
        </div>
      </Section>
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
      <Section tone="mist">
        <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Eyebrow>Curriculum</Eyebrow>
            <h2 className="h2 mb-4">What the RYT-200 covers</h2>
            <p className="text-muted">
              The syllabus goes beyond Yoga Alliance standards, joining world-class yoga education with the teaching of Samarthguru
              Siddharth Aulia.
            </p>
          </div>
          <Ticks items={CURRICULUM} />
        </div>
      </Section>
      <Section tone="cream">
        <SectionHead
          eyebrow="AYUSH recognised"
          title="Ministry of AYUSH certified yoga courses"
          lead="Three online courses registered with the Ministry of AYUSH, Government of India. Take them for your own practice, or step by step towards becoming an AYUSH-certified yoga instructor."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {AYUSH_COURSES.map(([t, m, d]) => (
            <div key={t} className="flex flex-col rounded-lg bg-white p-7 shadow-soft">
              <span className="pill mb-3 !bg-sky-100 !text-sky-800">{m}</span>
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
      <Section>
        <SectionHead
          eyebrow="Stay at Anand Dham"
          title="Accommodation and what is included"
          lead="Offline trainees live at Samarthguru Anand Dham, a clean, silent and pollution-free ashram by the River Ravi, with snow peaks on the horizon."
        />
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-lg border border-line p-7">
            <h3 className="mb-3 text-xl">Rooms and facilities</h3>
            <Ticks items={["Spacious meditation halls in nature", "Comfortable rooms with modern facilities", "Four-bedded, two-bedded or single rooms", "Sattvic vegetarian meals"]} />
          </div>
          <div className="rounded-lg border border-line p-7">
            <h3 className="mb-3 text-xl">Fees</h3>
            <dl className="grid gap-2 text-muted">
              {[
                ["Program fee (online or offline)", "₹60,000 ($640)"],
                ["Stay, meals, local travel: 4-bedded", "₹75,000 ($800)"],
                ["2-bedded", "₹85,000 ($900)"],
                ["Single", "₹95,000 ($1,000)"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line pb-2">
                  <dt>{k}</dt>
                  <dd className="shrink-0 font-semibold text-forest">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-lg border border-line p-7">
            <h3 className="mb-3 text-xl">Included in the package</h3>
            <Ticks
              items={[
                "Pick-up and drop from Pathankot station and Amritsar airport",
                "A day visit to Dharamshala and to the local Mini Goa",
                "Musical evenings on the banks of the Ravi",
                "Offline graduates get the Siddharth Dhyan Yoga retreat free",
              ]}
            />
          </div>
        </div>
      </Section>
      <Section tone="cream">
        <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Eyebrow>Why us</Eyebrow>
            <h2 className="h2">Why choose Siddharth Yogapeeth</h2>
          </div>
          <Ticks items={WHY} />
        </div>
      </Section>
      <Section>
        <div className="mx-auto max-w-3xl">
          <SectionHead eyebrow="Before you ask" title="Siddharth Yogapeeth FAQs" />
          <FaqList items={FAQ} />
        </div>
      </Section>
    </>
  );
}
