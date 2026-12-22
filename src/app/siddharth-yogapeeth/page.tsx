import type { Metadata } from "next";
import { ldJson, pageMeta } from "@/lib/seo";
import Link from "next/link";
import BookButton from "@/components/BookButton";
import { Band, CtaStrip, Eyebrow, FaqList, PageHead, Section, SectionHead, Ticks } from "@/components/ui";
import { toBookable } from "@/lib/booking";
import { getRooms, getUpcoming } from "@/lib/cal";
import { dateRange, daysBetween, rupees } from "@/lib/format";
import { PHOTOS, waLink } from "@/lib/site";

export const metadata: Metadata = pageMeta("/siddharth-yogapeeth/");
export const revalidate = 900;

/*
 * The page lists only the trainings that have dates in the calendar, with the calendar's dates, room charges and
 * online fees (owner, 2026-12-22). RYT-300 and RYT-500 have none today; they appear by themselves once they do.
 * The other facts follow the school's own site, https://siddharthyoga.org.
 */
type Fact = [string, string];
type Course = {
  level: string;
  mode: "Residential" | "Online";
  title: string;
  text: string;
  duration: string;
  who: string;
  /** For residential trainings: the calendar gives no program fee for them. */
  fee?: string;
  ask: string;
};

const COURSES: Course[] = [
  {
    level: "RYT-200",
    mode: "Residential",
    title: "Foundation training at the ashram",
    text: "The 200-hour training for new teachers, lived from sunrise sadhana to evening satsang. There is no program fee: you contribute only for your stay and meals.",
    duration: "21 days",
    who: "Anyone aged 18 or over",
    fee: "Free",
    ask: "Namaste, I would like to know about the RYT-200 residential teacher training.",
  },
  {
    level: "RYT-200",
    mode: "Online",
    title: "Foundation training from home",
    text: "The same 200-hour training, taught live over Zoom in English, with recordings, a digital course manual and one-to-one mentoring.",
    duration: "60 days",
    who: "Anyone aged 18 or over",
    ask: "Namaste, I would like to know about the RYT-200 online teacher training.",
  },
  {
    level: "RYT-300",
    mode: "Residential",
    title: "Advanced training",
    text: "For RYT-200 graduates ready to go deeper: advanced asana, the subtler side of pranayama and meditation, and more skilful teaching.",
    duration: "30 days",
    who: "RYT-200 graduates",
    fee: "₹90,000",
    ask: "Namaste, I would like to know about the RYT-300 teacher training.",
  },
  {
    level: "RYT-500",
    mode: "Residential",
    title: "Master training",
    text: "The complete 500-hour path in one stay, joining the 200-hour foundation and the 300-hour advanced training.",
    duration: "51 days",
    who: "Committed yoga practitioners",
    fee: "₹1,50,000",
    ask: "Namaste, I would like to know about the RYT-500 teacher training.",
  },
];

/** "RYT-200 (E)" and "RYT 200" are both RYT-200. */
const levelOf = (title: string) => {
  const m = /^RYT[- ]?(\d+)\b/i.exec(title.trim());
  return m ? `RYT-${m[1]}` : null;
};

/** For an RYT training the calendar has in a form not described above, such as RYT-300 online. */
const otherCourse = (level: string, mode: Course["mode"], days: number): Course => ({
  level,
  mode,
  title: "Yoga teacher training",
  text: "A Yoga Alliance teacher training of Siddharth Yogapeeth. Ask us for the details.",
  duration: `${days} days`,
  who: "",
  ask: `Namaste, I would like to know about the ${level} ${mode.toLowerCase()} teacher training.`,
});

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
  "Courses registered with the Ministry of AYUSH, Government of India, and Yoga Alliance teacher training.",
  "Experienced acharyas for asana, philosophy, anatomy and meditation, who stay with you through the whole training.",
  "Holistic growth: mental clarity, emotional balance and spiritual awakening, not only fitness.",
];

const FAQ: [string, string][] = [
  ["What is Siddharth Yogapeeth?", "The yoga school of Samarthguru Dhara, teaching authentic yogic practice under the guidance of Samarthguru Siddharth Aulia. It offers Yoga Alliance teacher training and online courses registered with the Ministry of AYUSH, Government of India."],
  ["Is the certificate recognised internationally?", "Yes. The school is registered with Yoga Alliance, so graduates can apply for its RYT credential, which is recognised around the world. To teach, you also follow the local rules and what your employer asks for."],
  ["Do I become an RYT automatically after the course?", "No. We give you the certificate, a letter of recommendation and the documents you need. You then apply to Yoga Alliance yourself and pay its registration fee."],
  ["Do I need experience to join RYT-200?", "No, beginners are welcome. About six months of regular practice helps; if you are completely new to yoga, start with Siddharth Dhyan Yoga. You must be at least 18, and there is no upper age limit."],
  ["What do I need to do to earn the certificate?", "Attend at least 90% of the training, complete the written work and the teaching practicum, score at least 70% in the written assessment and pass the practical one."],
  ["Where is the residential training held?", "At the ashram shown next to each batch. Samarthguru Dham, Murthal is on the GT Road near Delhi."],
  ["Can I pay in instalments?", "Yes. For programs above ₹50,000 you can pay in two instalments or by EMI. A 30% deposit holds your place, and the rest is due before the program starts."],
  ["What is the refund policy?", "You get a full refund, less processing fees, if you cancel more than 30 days before the start, and 50% if you cancel 15 to 30 days before. After that there is no refund, but you can move to a later batch once, free of charge, if you ask at least 7 days before the start."],
  ["Are there scholarships?", "Yes. Partial scholarships based on need are available for RYT-200, and you can also earn a lower fee through service at the ashram before your program. Ask us for details."],
  ["Is the yoga taught here religious?", "No. Yoga is taught as a science of body, breath and mind, open to people of every faith and of none."],
  ["How do I register?", "Send us an enquiry or a WhatsApp message and we will confirm the batch dates and fees and share the registration form. You can also book a batch on this page."],
];

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

export default async function YogapeethPage() {
  const { programs, today } = await getUpcoming(365);
  const ryt = programs.filter((p) => levelOf(p.title) && p.start_date >= today);
  const courses = [...COURSES];
  for (const p of ryt) {
    const level = levelOf(p.title)!;
    if (!courses.some((c) => c.level === level && c.mode === p.mode)) courses.push(otherCourse(level, p.mode, daysBetween(p.start_date, p.end_date)));
  }
  const trainings = (
    await Promise.all(
      courses.map(async (c) => {
        const batches = ryt.filter((p) => levelOf(p.title) === c.level && p.mode === c.mode);
        const next = batches.find((p) => p.booking_url);
        const rooms = next && c.mode === "Residential" ? await getRooms(next.booking_url) : [];
        const fee = c.fee ?? batches[0]?.fee_text.replace(/^Rs\.? ?([\d,]+)\/-$/, "₹$1");
        const facts: Fact[] = [["Duration", c.duration]];
        if (fee) facts.push(["Program fee", fee]);
        if (rooms.length) facts.push(["Stay and meals", `From ${rupees(rooms[0].total)}`]);
        if (c.who) facts.push(["Who can join", c.who]);
        return { ...c, batches, next, rooms, facts };
      }),
    )
  ).filter((c) => c.batches.length);
  const withRooms = trainings.filter((c) => c.rooms.length);
  const atMadhopur = trainings.some((c) => c.batches.some((p) => /madhopur/i.test(p.venue)));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(FAQ_LD)} />
      <PageHead
        crumbs={[{ label: "Programs", href: "/upcoming-program/" }, { label: "Siddharth Yogapeeth" }]}
        eyebrow="Yoga Alliance registered"
        title="Siddharth Yogapeeth"
        lead="Our school of yoga: Yoga Alliance teacher training, at the ashram or online, and shorter AYUSH-linked online courses for those who want to deepen their own practice."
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
          title="Become a yoga teacher"
          lead="Choose the training and the batch that suit you, and book your place here."
        />
        {!trainings.length && <p className="text-muted">New dates are being scheduled. Ask us for the next batch.</p>}
        <div className="grid gap-6 lg:grid-cols-2">
          {trainings.map((c) => (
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
                <ul className="mb-6 grid gap-1.5">
                  {c.batches.slice(0, 6).map((p) => (
                    <li key={p.code} className="flex flex-wrap justify-between gap-x-4">
                      <span>{dateRange(p.start_date, p.end_date)}</span>
                      <span className="text-muted">{p.mode === "Online" ? "Zoom" : p.venue}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap gap-3">
                  {c.next && (
                    <BookButton program={toBookable(c.next)} className="btn btn-leaf btn-sm">
                      Book the next batch
                    </BookButton>
                  )}
                  <a href={waLink(c.ask)} target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
                    Ask about this course
                  </a>
                </div>
              </article>
          ))}
        </div>
      </Section>

      {withRooms.length > 0 && (
        <Section tone="mist">
          <SectionHead
            eyebrow="Fees"
            title="Residential fees by room"
            lead="Your total is the program fee plus the room you choose. The room contribution covers your stay, meals and local travel for the whole training."
          />
          <div className={withRooms.length > 1 ? "grid items-start gap-6 lg:grid-cols-2" : "max-w-3xl"}>
            {withRooms.map((c) => (
              <div key={c.level} className="rounded-lg bg-white p-7 shadow-soft">
                <h3 className="text-xl">{c.level}</h3>
                <p className="mb-4 text-sm text-muted">
                  <span>{c.next!.venue}</span> · <span>{dateRange(c.next!.start_date, c.next!.end_date)}</span>
                </p>
                <table className="w-full text-left">
                  <thead className="text-sm text-muted">
                    <tr>
                      <th scope="col" className="pb-2 font-normal">Room</th>
                      <th scope="col" className="pb-2 pl-3 text-right font-normal">Per day</th>
                      <th scope="col" className="pb-2 pl-3 text-right font-normal">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.fee && (
                      <tr className="border-t border-line">
                        <th scope="row" colSpan={2} className="py-2.5 font-normal">Program fee</th>
                        <td className="py-2.5 pl-3 text-right font-semibold text-forest">{c.fee}</td>
                      </tr>
                    )}
                    {c.rooms.map((r) => (
                      <tr key={r.type} className="border-t border-line">
                        <th scope="row" className="py-2.5 font-normal">{r.type}</th>
                        <td className="py-2.5 pl-3 text-right text-muted">{rupees(r.perDay)}</td>
                        <td className="py-2.5 pl-3 text-right font-semibold text-forest">{rupees(r.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </Section>
      )}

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
        <Eyebrow light>Samarthguru Dham, Murthal</Eyebrow>
        <h2 className="h2 mb-4">Train at the ashram</h2>
        <p className="mb-7 text-lg text-white/85">
          A green forest campus on the historic GT Road near Delhi, with quiet halls for practice and fresh sattvic meals.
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
        <div className={`grid gap-6 ${atMadhopur ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          <div className="rounded-lg border border-line p-7">
            <h3 className="mb-3 text-xl">Training</h3>
            <Ticks items={["All sessions with senior acharyas", "Course manual, props and study materials", "Supervised teaching practicum", "Help with your Yoga Alliance registration"]} />
          </div>
          <div className="rounded-lg border border-line p-7">
            <h3 className="mb-3 text-xl">Stay and meals</h3>
            <Ticks items={["Shared, two-bedded or single rooms", "Three fresh sattvic vegetarian meals a day", "Spacious halls for asana and meditation", "Limited Wi-Fi in the common areas"]} />
          </div>
          {atMadhopur && (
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
          )}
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
