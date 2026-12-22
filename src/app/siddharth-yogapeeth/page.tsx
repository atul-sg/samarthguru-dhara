import type { Metadata } from "next";
import { ldJson, pageMeta } from "@/lib/seo";
import Link from "next/link";
import BookButton from "@/components/BookButton";
import { Band, CtaStrip, Eyebrow, FaqList, PageHead, Section, SectionHead, Ticks } from "@/components/ui";
import { toBookable } from "@/lib/booking";
import { getUpcoming } from "@/lib/cal";
import { dateRange, todayIso } from "@/lib/format";
import { PHOTOS, waLink } from "@/lib/site";

export const metadata: Metadata = pageMeta("/siddharth-yogapeeth/");
export const revalidate = 900;

/*
 * Course facts, fees and batch dates follow the school's own site, https://siddharthyoga.org (owner, 2026-12-22).
 * Batches that have begun drop off the page by themselves; add new ones here.
 */
type Batch = { start: string; end: string; place: "Murthal" | "Madhopur" | "Zoom" };
type Course = { level: string; mode: "Residential" | "Online"; title: string; text: string; facts: [string, string][]; batches: Batch[]; ask: string };

const COURSES: Course[] = [
  {
    level: "RYT-200",
    mode: "Residential",
    title: "Foundation training at the ashram",
    text: "The 200-hour training for new teachers, lived from sunrise sadhana to evening satsang. There is no program fee: you contribute only for your stay and meals.",
    facts: [["Duration", "21 days"], ["Program fee", "Free"], ["Stay and meals", "From ₹54,600"], ["Who can join", "Anyone aged 18 or over"]],
    batches: [
      { start: "2027-01-01", end: "2027-01-21", place: "Murthal" },
      { start: "2027-02-01", end: "2027-02-21", place: "Madhopur" },
      { start: "2027-03-01", end: "2027-03-21", place: "Murthal" },
      { start: "2027-04-01", end: "2027-04-21", place: "Madhopur" },
    ],
    ask: "Namaste, I would like to know about the RYT-200 residential teacher training.",
  },
  {
    level: "RYT-200",
    mode: "Online",
    title: "Foundation training from home",
    text: "The same 200-hour training, taught live over Zoom in English, with recordings, a digital course manual and one-to-one mentoring.",
    facts: [["Duration", "60 days"], ["Program fee", "₹45,000"], ["Who can join", "Anyone aged 18 or over"]],
    batches: [
      { start: "2027-01-01", end: "2027-03-01", place: "Zoom" },
      { start: "2027-03-02", end: "2027-04-30", place: "Zoom" },
    ],
    ask: "Namaste, I would like to know about the RYT-200 online teacher training.",
  },
  {
    level: "RYT-300",
    mode: "Residential",
    title: "Advanced training",
    text: "For RYT-200 graduates ready to go deeper: advanced asana, the subtler side of pranayama and meditation, and more skilful teaching.",
    facts: [["Duration", "30 days"], ["Program fee", "₹90,000"], ["Stay and meals", "From ₹1,12,500"], ["Who can join", "RYT-200 graduates"]],
    batches: [
      { start: "2027-01-01", end: "2027-01-30", place: "Madhopur" },
      { start: "2027-04-22", end: "2027-05-21", place: "Madhopur" },
    ],
    ask: "Namaste, I would like to know about the RYT-300 teacher training.",
  },
  {
    level: "RYT-500",
    mode: "Residential",
    title: "Master training",
    text: "The complete 500-hour path in one stay, joining the 200-hour foundation and the 300-hour advanced training.",
    facts: [["Duration", "51 days"], ["Program fee", "₹1,50,000"], ["Stay and meals", "From ₹1,87,500"], ["Who can join", "Committed yoga practitioners"]],
    batches: [{ start: "2027-04-01", end: "2027-05-21", place: "Madhopur" }],
    ask: "Namaste, I would like to know about the RYT-500 teacher training.",
  },
];

/** Stay, meals and local travel for the whole training, on top of the program fee. */
const STAY: { level: string; fee: string; shared: string; beds: string; double: string; single: string }[] = [
  { level: "RYT-200", fee: "Free", shared: "₹54,600", beds: "5-bedded", double: "₹67,200", single: "₹79,800" },
  { level: "RYT-300", fee: "₹90,000", shared: "₹1,12,500", beds: "4-bedded", double: "₹1,27,500", single: "₹1,42,500" },
  { level: "RYT-500", fee: "₹1,50,000", shared: "₹1,87,500", beds: "4-bedded", double: "₹2,12,500", single: "₹2,37,500" },
];

const PHASES: [string, string][] = [
  ["Foundations of practice", "Asana alignment, Surya Namaskar, the basics of pranayama, and settling into a daily sadhana."],
  ["Deepening and philosophy", "The Yoga Sutras, the Gita, subtle anatomy and a deeper immersion in meditation."],
  ["Teaching methodology", "Cueing, sequencing, hands-on adjustments and the ethics of teaching."],
  ["Practicum and certification", "Supervised teaching, assessment and your certificate."],
];

const DAY: [string, string][] = [
  ["05:30", "Morning sadhana"],
  ["07:00", "Asana and pranayama"],
  ["12:30", "Philosophy and theory"],
  ["16:30", "Teaching practicum"],
  ["19:00", "Meditation and satsang"],
];

const CURRICULUM = [
  "Hatha Yoga and Vinyasa flow",
  "Siddharth Dhyan Yoga (meditation)",
  "Pranayama and breathwork",
  "Yoga philosophy: Patanjali and the Bhagavad Gita",
  "Anatomy and physiology for yoga teachers",
  "Ayurveda and holistic health",
  "Teaching methodology and supervised practice teaching",
  "Mudra healing and energy work",
  "Yoga Nidra and restorative practice",
  "Karma Yoga, Bhakti Yoga and Gyan Yoga",
  "Sanskrit and Sahaj chanting",
  "The business of yoga, and ethics for teachers",
];

const FACULTY: [string, string, string][] = [
  ["Dr. Lalit Chander", "Naturopathy and yoga", "A natural healer with more than 25 years of clinical experience. He holds an Advanced Diploma in Naturopathy and Yoga and an MD in Electro Homoeopathy, and also practises acupuncture."],
  ["Sachin Chamola", "Hatha Yoga and asana", "A yoga teacher for more than five years in Rishikesh, Goa and Dharamshala, known for traditional Hatha Yoga with precise alignment."],
  ["Dr. Ashok Dhillon", "Anatomy", "A physician (MBBS, MD Medicine, Government Medical College Jammu) who joins medical knowledge with spiritual understanding."],
  ["Manish Poras", "Yoga philosophy and meditation", "A yoga teacher since 2018 with an M.A. in Yoga, who guides students beyond physical practice towards self-awareness."],
];

const VOICES: [string, string, string][] = [
  ["The certification is globally recognised, but the wisdom gained here is priceless. It empowered me to become a Yoga Instructor for the Punjab Government.", "Ankita", "RYT-200 graduate, Pathankot"],
  ["They don't just teach yoga; they provide a blueprint for 100 years of healthy living.", "Dr. Munish", "Wellness professional, Amritsar"],
  ["From the scientific Hatha Yoga sessions to soulful musical evenings by the River Ravi, every moment brings you closer to your spirit.", "Sw. Anhad and Ma Monika", "Haryana"],
];

const AYUSH_COURSES: [string, string, string, string][] = [
  ["Yoga Course 1: Foundation", "6 days (15 days online)", "₹5,000", "The basics of yoga, equivalent to the Yoga Volunteer Certificate. It is the first part of the path to the AYUSH Yoga Instructor course."],
  ["Yoga Course 2: Certificate", "60 days online", "₹11,000", "Advanced practice, equivalent to Yoga Protocol Instructor. The second part of the path, approved by the AYUSH department, Government of India."],
  ["Yoga Course 3: Teacher", "90 days online", "₹16,000", "Become a yoga teacher. Equivalent to the AYUSH Yoga Wellness Instructor course and approved by the AYUSH department, Government of India."],
];

const WHY = [
  "Guidance inspired by an enlightened master, Samarthguru Siddharth Aulia, whose teaching shapes the curriculum.",
  "An authentic lineage: a unit of Samarthguru Dhara, devoted to the purest forms of yoga and meditation.",
  "Courses registered with the Ministry of AYUSH, Government of India, and Yoga Alliance RYT-200, RYT-300 and RYT-500 teacher training.",
  "Experienced acharyas for asana, philosophy, anatomy and meditation, who stay with you through the whole training.",
  "Holistic growth: mental clarity, emotional balance and spiritual awakening, not only fitness.",
];

const FAQ: [string, string][] = [
  ["What is Siddharth Yogapeeth?", "The yoga school of Samarthguru Dhara, teaching authentic yogic practice under the guidance of Samarthguru Siddharth Aulia. It offers Yoga Alliance teacher training and online courses registered with the Ministry of AYUSH, Government of India."],
  ["What is the difference between RYT-200, RYT-300 and RYT-500?", "RYT-200 is the 200-hour foundation, taken as 21 days at the ashram or 60 days online. RYT-300 is 30 days of advanced training for RYT-200 graduates. RYT-500 is the full 500 hours in 51 days; you can also reach it by completing RYT-200 and then RYT-300."],
  ["Is the certificate recognised internationally?", "Yes. The school is registered with Yoga Alliance, so graduates can apply for its RYT credential, which is recognised around the world. To teach, you also follow the local rules and what your employer asks for."],
  ["Do I become an RYT automatically after the course?", "No. We give you the certificate, a letter of recommendation and the documents you need. You then apply to Yoga Alliance yourself and pay its registration fee."],
  ["Do I need experience to join RYT-200?", "No, beginners are welcome. About six months of regular practice helps; if you are completely new to yoga, start with Siddharth Dhyan Yoga. You must be at least 18, and there is no upper age limit."],
  ["What do I need to do to earn the certificate?", "Attend at least 90% of the training, complete the written work and the teaching practicum, score at least 70% in the written assessment and pass the practical one."],
  ["Where is the residential training held?", "RYT-200 batches are held at Samarthguru Dham, Murthal, on the GT Road near Delhi, and at Samarthguru Anand Dham, Madhopur, Punjab, by the River Ravi, 18 km from Pathankot. RYT-300 and RYT-500 are held at Madhopur."],
  ["Can I pay in instalments?", "Yes. For programs above ₹50,000 you can pay in two instalments or by EMI. A 30% deposit holds your place, and the rest is due before the program starts."],
  ["What is the refund policy?", "You get a full refund, less processing fees, if you cancel more than 30 days before the start, and 50% if you cancel 15 to 30 days before. After that there is no refund, but you can move to a later batch once, free of charge, if you ask at least 7 days before the start."],
  ["Are there scholarships?", "Yes. Partial scholarships based on need are available for RYT-200, and you can also earn a lower fee through service at the ashram before your program. Ask us for details."],
  ["Is the yoga taught here religious?", "No. Yoga is taught as a science of body, breath and mind, open to people of every faith and of none."],
  ["How do I register?", "Send us an enquiry or a WhatsApp message and we will confirm the batch dates and fees and share the registration form. Online batches can be booked on this page."],
];

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

export default async function YogapeethPage() {
  const { programs } = await getUpcoming(365);
  const today = todayIso();
  /** The calendar's booking page for an online batch; ashram batches are arranged on WhatsApp. */
  const bookable = (c: Course) => {
    if (c.mode !== "Online") return undefined;
    return programs.find((p) => p.mode === "Online" && /^RYT[- ]?200/i.test(p.title) && p.booking_url && p.start_date >= today);
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(FAQ_LD)} />
      <PageHead
        crumbs={[{ label: "Programs", href: "/upcoming-program/" }, { label: "Siddharth Yogapeeth" }]}
        eyebrow="Yoga Alliance registered"
        title="Siddharth Yogapeeth"
        lead="Our school of yoga: Yoga Alliance teacher training from RYT-200 to RYT-500, at our ashrams or online, and shorter AYUSH-linked online courses for those who want to deepen their own practice."
      />
      <Section tone="cream">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow>Our mission</Eyebrow>
          <h2 className="h2 mb-5">Your gateway to a 100-year healthy life</h2>
          <p className="text-[1.05rem] text-muted">
            Siddharth Yogapeeth is more than a yoga school. It is a unit of Samarthguru Dhara and carries forward our founder&apos;s
            vision: to give everyone a blueprint for a hundred years of healthy, blissful living. Its teaching joins Gyan, Bhakti, Hatha
            and Karma Yoga into Sahaj Yoga, the natural path to awakening.
          </p>
        </div>
      </Section>

      <Section id="courses" className="scroll-mt-20">
        <SectionHead
          eyebrow="Teacher training"
          title="Three steps from student to teacher"
          lead="Start with the 200-hour foundation, go deeper with the 300-hour advanced training, or take the complete 500 hours in one stay."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          {COURSES.map((c) => {
            const batches = c.batches.filter((b) => b.start >= today);
            const book = bookable(c);
            return (
              <article key={c.level + c.mode} className="flex flex-col rounded-lg bg-white p-7 shadow-soft">
                <p className="mb-3 flex flex-wrap gap-2">
                  <span className="pill !bg-forest !text-white">{c.level}</span>
                  <span className="pill !bg-cream !text-forest">{c.mode}</span>
                </p>
                <h3 className="mb-2 text-2xl">{c.title}</h3>
                <p className="mb-5 text-muted">{c.text}</p>
                <dl className="mb-5 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5">
                  {c.facts.map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-sm text-muted">{k}</dt>
                      <dd className="font-head font-bold text-forest">{v}</dd>
                    </div>
                  ))}
                </dl>
                <h4 className="mb-2 font-head text-base font-bold">Next batches</h4>
                {batches.length ? (
                  <ul className="mb-6 grid gap-1.5">
                    {batches.map((b) => (
                      <li key={b.start} className="flex flex-wrap justify-between gap-x-4">
                        <span>{dateRange(b.start, b.end)}</span>
                        <span className="text-muted">{b.place}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mb-6 text-muted">New dates are being scheduled. Ask us for the next batch.</p>
                )}
                <div className="mt-auto flex flex-wrap gap-3">
                  {book && (
                    <BookButton program={toBookable(book)} className="btn btn-leaf btn-sm">
                      Book the next batch
                    </BookButton>
                  )}
                  <a href={waLink(c.ask)} target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
                    Ask about this course
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </Section>

      <Section tone="mist">
        <SectionHead
          eyebrow="Fees"
          title="Residential fees by room"
          lead="Your total is the program fee plus the room you choose. The room contribution covers your stay, meals and local travel for the whole training."
        />
        {/* Phones get one card per training; the table needs more width. */}
        <div className="grid gap-4 md:hidden">
          {STAY.map((r) => (
            <div key={r.level} className="rounded-lg bg-white p-6 shadow-soft">
              <h3 className="mb-3 text-xl">{r.level}</h3>
              <dl className="grid gap-2">
                {[["Program fee", r.fee], [r.beds, r.shared], ["2-bedded", r.double], ["Single", r.single]].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-line pb-2 last:border-0 last:pb-0">
                    <dt className="text-muted">{k}</dt>
                    <dd className="font-semibold text-forest">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <div className="hidden overflow-hidden rounded-lg bg-white shadow-soft md:block">
          <table className="w-full text-left">
            <thead className="bg-forest font-head text-white">
              <tr>
                {["Training", "Program fee", "Shared room", "2-bedded", "Single"].map((h) => (
                  <th key={h} scope="col" className="px-5 py-3.5 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {STAY.map((r) => (
                <tr key={r.level} className="border-t border-line align-top">
                  <th scope="row" className="px-5 py-4 font-head font-bold">{r.level}</th>
                  <td className="px-5 py-4 font-semibold text-forest">{r.fee}</td>
                  <td className="px-5 py-4">
                    {r.shared} <span className="block text-sm text-muted">{r.beds}</span>
                  </td>
                  <td className="px-5 py-4">{r.double}</td>
                  <td className="px-5 py-4">{r.single}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-5 text-muted">
          The first 30 people to sign up get 10% off the RYT-300 program fee and 15% off the RYT-500 program fee.
        </p>
      </Section>

      <Section>
        <div className="grid items-start gap-14 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <SectionHead eyebrow="Course structure" title="How your training unfolds" />
            <ol className="grid gap-7">
              {PHASES.map(([t, d], i) => (
                <li key={t} className="flex gap-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sun font-head font-bold text-night">{i + 1}</span>
                  <div>
                    <h3 className="mb-1 text-xl">{t}</h3>
                    <p className="text-muted">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="overflow-hidden rounded-lg bg-white shadow-soft">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTOS.yogaClass} alt="A yoga class at the ashram" loading="lazy" className="aspect-[3/2] w-full object-cover" />
            <div className="p-7">
              <h3 className="mb-4 text-xl">A day in the ashram</h3>
              <dl className="grid gap-2.5">
                {DAY.map(([time, what]) => (
                  <div key={time} className="flex gap-5 border-b border-line pb-2.5 last:border-0 last:pb-0">
                    <dt className="w-12 shrink-0 font-head font-bold text-forest">{time}</dt>
                    <dd>{what}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="cream">
        <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Eyebrow>Curriculum</Eyebrow>
            <h2 className="h2 mb-4">What the training covers</h2>
            <p className="text-muted">
              The syllabus goes beyond Yoga Alliance standards, joining world-class yoga education with the teaching of Samarthguru
              Siddharth Aulia.
            </p>
          </div>
          <Ticks items={CURRICULUM} />
        </div>
      </Section>

      <Section>
        <SectionHead
          eyebrow="Faculty"
          title="Who you learn from"
          lead="Experienced teachers of asana, philosophy, anatomy and meditation guide every batch."
        />
        <ul className="grid gap-x-12 gap-y-9 md:grid-cols-2">
          {FACULTY.map(([n, r, d]) => (
            <li key={n} className="border-t-2 border-sun pt-5">
              <h3 className="text-xl">{n}</h3>
              <p className="mb-2 font-head text-sm font-bold text-forest">{r}</p>
              <p className="text-muted">{d}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="mist">
        <SectionHead
          eyebrow="AYUSH recognised"
          title="Ministry of AYUSH certified yoga courses"
          lead="Three online courses registered with the Ministry of AYUSH, Government of India. Take them for your own practice, or step by step towards becoming an AYUSH-certified yoga instructor."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {AYUSH_COURSES.map(([t, m, fee, d]) => (
            <div key={t} className="flex flex-col rounded-lg bg-white p-7 shadow-soft">
              <span className="pill mb-3 !bg-cream !text-forest">{m}</span>
              <h3 className="mb-2 text-xl">{t}</h3>
              <p className="mb-4 flex-1 text-muted">{d}</p>
              <p className="mb-5 font-head text-lg font-bold text-forest">{fee}</p>
              <a href={waLink(`Namaste, please share the next dates for the ${t} yoga course.`)} target="_blank" rel="noopener" className="btn btn-ghost btn-sm w-fit">
                Ask for dates
              </a>
            </div>
          ))}
        </div>
      </Section>
      <Band image={PHOTOS.mountain}>
        <Eyebrow light>Murthal and Madhopur</Eyebrow>
        <h2 className="h2 mb-4">Train at the ashram</h2>
        <p className="mb-7 text-lg text-white/85">
          Samarthguru Dham, Murthal is a green forest campus on the historic GT Road near Delhi. Samarthguru Anand Dham, Madhopur lies by
          the River Ravi in the Himalayan foothills.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="#courses" className="btn btn-sun">
            See the batches
          </Link>
          <Link href="/ashrams/" className="btn btn-ghost-light">
            About the ashrams
          </Link>
        </div>
      </Band>

      <Section>
        <SectionHead eyebrow="Your stay" title="What is included in residential training" />
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-lg border border-line p-7">
            <h3 className="mb-3 text-xl">Training</h3>
            <Ticks items={["All sessions with senior acharyas", "Course manual, props and study materials", "Supervised teaching practicum", "Help with your Yoga Alliance registration"]} />
          </div>
          <div className="rounded-lg border border-line p-7">
            <h3 className="mb-3 text-xl">Stay and meals</h3>
            <Ticks items={["Shared, two-bedded or single rooms", "Three fresh sattvic vegetarian meals a day", "Spacious halls for asana and meditation", "Limited Wi-Fi in the common areas"]} />
          </div>
          <div className="rounded-lg border border-line p-7">
            <h3 className="mb-3 text-xl">At Madhopur</h3>
            <Ticks
              items={[
                "Free pick-up and drop from Pathankot station and Amritsar airport",
                "Trips to Dharamshala and to the local Mini Goa",
                "A musical evening on the banks of the Ravi",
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

      <Section tone="sun">
        <h2 className="h2 mb-10 !text-night">What our students say</h2>
        <div className="grid gap-10 md:grid-cols-3 md:gap-12">
          {VOICES.map(([q, n, r]) => (
            <figure key={n} className="flex flex-col">
              <blockquote className="serif mb-5 text-2xl leading-snug text-ink">&ldquo;{q}&rdquo;</blockquote>
              <figcaption className="mt-auto border-t border-night/30 pt-3 text-night">
                <b className="block font-head">{n}</b>
                <span className="text-sm">{r}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section>
        <div className="mx-auto max-w-3xl">
          <SectionHead eyebrow="Before you ask" title="Siddharth Yogapeeth FAQs" />
          <FaqList items={FAQ} />
          <CtaStrip ask="Ask about teacher training" askText="Namaste, I would like to know about the yoga teacher training at Siddharth Yogapeeth." registerHref="#courses" registerLabel="See the courses" />
        </div>
      </Section>
    </>
  );
}
