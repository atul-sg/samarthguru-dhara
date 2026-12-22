import type { Metadata } from "next";
import { ldJson, pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Clock, Home, IndianRupee, MonitorPlay, UsersRound } from "lucide-react";
import { AcharyaName } from "@/components/AcharyaIcon";
import BookButton from "@/components/BookButton";
import ReadMore from "@/components/ReadMore";
import { WhatsappIcon } from "@/components/SocialIcons";
import { Crumbs, CtaStrip, Eyebrow, FaqList, Section, SectionHead, Ticks } from "@/components/ui";
import { toBookable } from "@/lib/booking";
import { getProgramCatalogue, getRooms, getUpcoming, type Program, type ProgramInfo, type Room } from "@/lib/cal";
import { dateRange, daysBetween, rupees } from "@/lib/format";
import { listedProgram, type ListedProgram } from "@/lib/program-guide";
import { PHOTOS, waLink } from "@/lib/site";

export const metadata: Metadata = pageMeta("/siddharth-yogapeeth/");
export const revalidate = 900;

/*
 * Every program here comes live from the calendar: its description, dates, times, teachers, fees and rooms (owner,
 * 2026-12-22). Only programs with dates are shown; another RYT training or AYUSH course appears once it has some.
 * The rest of the page follows the school's own site, https://siddharthyoga.org.
 */
const RYT = /^RYT[- ]?(\d+)\b/i;
const AYUSH = /^Yoga Course[- ]?(\d+)\b/i;

/** For trainings the calendar does not describe yet. */
const RYT_TEXT: Record<string, string> = {
  "RYT-300": "For RYT-200 graduates ready to go deeper: advanced asana, the subtler side of pranayama and meditation, and more skilful teaching.",
  "RYT-500": "The complete 500-hour path in one stay, joining the 200-hour foundation and the 300-hour advanced training.",
};

/** One way to take a course: at an ashram or online. */
type Option = { mode: Program["mode"]; batches: Program[]; next: Program; rooms: Room[] };
type Course = { name: string; info: ListedProgram; options: Option[] };

/** The courses whose calendar name matches, in the order of the number in it (RYT-200, RYT-300 …). */
async function coursesOf(pattern: RegExp, label: string, programs: Program[], catalogue: ProgramInfo[]): Promise<Course[]> {
  const byNumber = new Map<number, Program[]>();
  for (const p of programs) {
    const n = Number(pattern.exec(p.title.trim())?.[1]);
    if (n) byNumber.set(n, [...(byNumber.get(n) || []), p]);
  }
  return Promise.all(
    [...byNumber].sort(([a], [b]) => a - b).map(async ([n, all]) => {
      const name = `${label}-${n}`;
      const options = await Promise.all(
        (["Residential", "Online"] as const)
          .map((mode) => ({ mode, batches: all.filter((p) => p.mode === mode) }))
          .filter((o) => o.batches.length)
          .map(async (o) => {
            const next = o.batches.find((p) => p.booking_url) || o.batches[0];
            return { ...o, next, rooms: o.mode === "Residential" && next.booking_url ? await getRooms(next.booking_url) : [] };
          }),
      );
      return { name, info: listedProgram(name, catalogue, { text: RYT_TEXT[name] }), options };
    }),
  );
}

/** "Rs 5000/- or $60/-" and "5000" read as "₹5,000 or $60" and "₹5,000"; other wording is kept. */
const feeOf = (p: Program) => {
  const inr = /^\D{0,4}(\d[\d,]*)/.exec(p.fee_text)?.[1];
  if (!inr) return p.fee_text;
  const usd = /\$\s*(\d[\d,]*)/.exec(p.fee_text)?.[1];
  return rupees(Number(inr.replace(/,/g, ""))) + (usd ? ` or $${usd}` : "");
};

/** "06.00-07.15 am" and "6-7 am" read as "6:00-7:15 AM" and "6:00-7:00 AM". */
const timeOf = (t: string) => {
  const m = /^0?(\d+)(?:[:.](\d\d))?\s*-\s*0?(\d+)(?:[:.](\d\d))?\s*([ap]m)$/i.exec(t.trim());
  return m ? `${m[1]}:${m[2] || "00"}-${m[3]}:${m[4] || "00"} ${m[5].toUpperCase()}` : t;
};
const timesOf = (p: Program) => (p.parts[0]?.sessions || []).map((s) => timeOf(s.time)).filter(Boolean);
const teachersOf = (p: Program) => p.acharyas.filter((a) => !/^(yoga )?team$/i.test(a.trim()));

/** What the calendar says of the next batch: length, fee, daily times and teachers. */
function Facts({ o, name }: { o: Option; name: string }) {
  const times = timesOf(o.next);
  const teachers = teachersOf(o.next);
  const days = daysBetween(o.next.start_date, o.next.end_date);
  const row = "flex items-start gap-3";
  const icon = "mt-1 shrink-0 text-forest";
  return (
    <ul className="grid gap-2.5">
      <li className={row}>
        <CalendarDays size={17} className={icon} />
        <span>{`${days} days`}</span>
      </li>
      <li className={row}>
        <IndianRupee size={17} className={icon} />
        {o.mode === "Online" ? (
          <b className="font-head text-forest">{feeOf(o.next)}</b>
        ) : (
          <span>
            {/* The calendar gives no program fee for ashram programs; the owner confirmed there is none for RYT-200. */}
            {name === "RYT-200" && <b className="block font-head text-forest">No program fee</b>}
            {o.rooms.length > 0 ? (
              <>
                <span>Stay and meals</span> <b className="font-head text-forest">{`From ${rupees(o.rooms[0].total)}`}</b>
              </>
            ) : (
              name !== "RYT-200" && <span>{o.next.fee_text}</span>
            )}
          </span>
        )}
      </li>
      {times.length > 0 && (
        <li className={row}>
          <Clock size={17} className={icon} />
          <span>
            {times.map((t) => (
              <span key={t} className="block">{t}</span>
            ))}
          </span>
        </li>
      )}
      {teachers.length > 0 && (
        <li className={row}>
          <UsersRound size={17} className={icon} />
          <span className="flex flex-wrap gap-x-4 gap-y-1.5">
            {teachers.map((a) => (
              <AcharyaName key={a} name={a} photos={o.next.acharya_photos} size={26} />
            ))}
          </span>
        </li>
      )}
    </ul>
  );
}

/** The dates of a course, each with its own booking. */
function Batches({ list, max }: { list: Program[]; max: number }) {
  return (
    <ul className="divide-y divide-line border-t border-line">
      {list.slice(0, max).map((p) => (
        <li key={p.code} className="flex min-h-14 items-center justify-between gap-4 py-2">
          <span>
            <span className="block font-head font-bold">{dateRange(p.start_date, p.end_date)}</span>
            {p.mode !== "Online" && <span className="block text-sm text-muted">{p.venue}</span>}
          </span>
          <BookButton program={toBookable(p)} className="btn btn-ghost btn-sm shrink-0">
            Book <ArrowUpRight size={15} />
          </BookButton>
        </li>
      ))}
    </ul>
  );
}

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
  const [{ programs, today }, catalogue] = await Promise.all([getUpcoming(365), getProgramCatalogue()]);
  const upcoming = programs.filter((p) => p.start_date >= today);
  const [ryt, ayush] = await Promise.all([coursesOf(RYT, "RYT", upcoming, catalogue), coursesOf(AYUSH, "Yoga Course", upcoming, catalogue)]);
  const stay = ryt.flatMap((c) => c.options.filter((o) => o.rooms.length).map((o) => ({ ...o, name: c.name })));
  const atMadhopur = ryt.some((c) => c.options.some((o) => o.batches.some((p) => /madhopur/i.test(p.venue))));
  /** The next batch of each way to train, for the strip under the header. */
  const starting = [...ryt, ...ayush]
    .flatMap((c) => c.options.map((o) => ({ name: c.name, ...o })))
    .filter((o) => o.next.booking_url)
    .slice(0, 3);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(FAQ_LD)} />
      <section className="relative overflow-hidden bg-night pb-32 pt-10 text-white">
        {/* On phones and tablets the photo sits above the text; from lg it fills the right of the header. */}
        <div className="absolute inset-x-0 top-24 h-[340px] md:h-[460px] lg:bottom-0 lg:left-auto lg:top-0 lg:h-auto lg:w-[66%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.yogaAsana} alt="" className="h-full w-full object-cover object-[48%_35%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-transparent via-45% to-night lg:bg-gradient-to-r lg:from-night lg:via-night/35 lg:via-35% lg:to-transparent" />
        </div>
        <div className="wrap relative">
          <Crumbs items={[{ label: "Programs", href: "/upcoming-program/" }, { label: "Siddharth Yogapeeth" }]} light />
          <div className="rise max-w-xl pt-64 md:pt-96 lg:pb-8 lg:pt-10">
            <Eyebrow light>Yoga Alliance registered</Eyebrow>
            <h1 className="mb-5 !text-white" style={{ fontSize: "clamp(2.4rem, 5vw, 3.8rem)" }}>
              Siddharth Yogapeeth
            </h1>
            <p className="mb-8 text-lg text-white/90">
              Our school of yoga: Yoga Alliance teacher training, at the ashram or online, and shorter AYUSH-linked online courses for those who want to deepen their own practice.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#courses" className="btn btn-sun">
                See the courses <ArrowRight size={18} />
              </a>
              <a href={waLink("Namaste, I would like to know about the yoga courses at Siddharth Yogapeeth.")} target="_blank" rel="noopener" className="btn btn-ghost-light">
                <WhatsappIcon /> Ask on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {starting.length > 0 && (
        <div className="wrap relative z-10 -mt-16">
          <ul className="grid divide-y divide-line overflow-hidden rounded-lg bg-white shadow-soft md:auto-cols-fr md:grid-flow-col md:divide-x md:divide-y-0">
            {starting.map((o) => (
              <li key={o.name + o.mode} className="flex items-center justify-between gap-4 p-5 lg:p-6">
                <div>
                  <p className="text-sm text-muted">
                    <span>{o.name}</span> · <span>{o.mode}</span>
                  </p>
                  <p className="font-head text-lg font-bold">{dateRange(o.next.start_date, o.next.end_date)}</p>
                </div>
                <BookButton program={toBookable(o.next)} className="btn btn-leaf btn-sm shrink-0">
                  Book <ArrowUpRight size={15} />
                </BookButton>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Section id="courses" className="scroll-mt-16">
        {!ryt.length && !ayush.length && <p className="text-muted">New dates are being scheduled. Ask us for the next batch.</p>}
        <div className="grid gap-20">
          {ryt.map((c) => (
            <div key={c.name} className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
              <div className="lg:sticky lg:top-28">
                <Eyebrow>Teacher training</Eyebrow>
                <h2 className="font-head font-extrabold mb-4 leading-none text-forest" style={{ fontSize: "clamp(3rem, 6vw, 4.8rem)" }}>{c.name}</h2>
                {c.info.en && <p className="serif -mt-2 mb-5 text-[1.7rem] leading-snug text-forest">{c.info.en}</p>}
                <div className="rich text-[1.05rem] text-muted" dangerouslySetInnerHTML={{ __html: c.info.html }} />
                <a href={waLink(`Namaste, I would like to know about the ${c.name} teacher training.`)} target="_blank" rel="noopener" className="btn btn-ghost mt-3">
                  <WhatsappIcon /> Ask about this course
                </a>
              </div>
              <div className={`grid gap-6 ${c.options.length > 1 ? "md:grid-cols-2" : ""}`}>
                {c.options.map((o) => {
                  const Icon = o.mode === "Online" ? MonitorPlay : Home;
                  return (
                    <article key={o.mode} className="overflow-hidden rounded-lg bg-white shadow-soft">
                      <h3 className={`flex items-center gap-3 px-6 py-4 text-xl ${o.mode === "Online" ? "bg-sun !text-night" : "bg-forest !text-white"}`}>
                        <Icon size={21} /> <span>{o.mode === "Online" ? "Online, from home" : "At the ashram"}</span>
                      </h3>
                      <div className="px-6 pb-4 pt-5">
                        <Facts o={o} name={c.name} />
                        <h4 className="mb-2 mt-6 font-head text-base font-bold">Next batches</h4>
                        <Batches list={o.batches} max={6} />
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {ayush.length > 0 && (
        <Section tone="cream">
          <div className="mb-12 grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
            <div>
              <Eyebrow>AYUSH recognised</Eyebrow>
              <h2 className="h2 mb-4">Yoga courses, one step after another</h2>
              <p className="lead">
                Online courses linked to the Ministry of AYUSH, Government of India. Take them for your own practice, or step by step towards teaching yoga.
              </p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTOS.yogaSunrise} alt="Four people stretching with raised arms at sunrise" loading="lazy" className="aspect-[2/1] w-full rounded-lg object-cover object-[50%_35%]" />
          </div>
          <ol className="overflow-hidden rounded-lg bg-white shadow-soft">
            {ayush.map((c, i) => {
              const o = c.options.find((x) => x.next.booking_url) || c.options[0];
              return (
                <li key={c.name} className="grid gap-x-10 gap-y-6 border-line p-6 [&+&]:border-t sm:p-8 lg:grid-cols-[1.25fr_0.75fr_1fr]">
                  <div className="flex gap-5">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-forest font-head text-xl font-extrabold text-white">{i + 1}</span>
                    <div>
                      <h3 className="text-2xl">{c.name}</h3>
                      {c.info.en && <p className="serif mb-2 text-xl leading-snug text-forest">{c.info.en}</p>}
                      <ReadMore html={c.info.html} />
                    </div>
                  </div>
                  <Facts o={o} name={c.name} />
                  <div>
                    <h4 className="mb-2 font-head text-base font-bold">Next batches</h4>
                    <Batches list={o.batches} max={3} />
                  </div>
                </li>
              );
            })}
          </ol>
        </Section>
      )}

      <Section>
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHead eyebrow="Teacher training" title="How your training unfolds" />
            <ol className="relative grid gap-8 before:absolute before:bottom-6 before:left-[21px] before:top-4 before:w-0.5 before:bg-sun">
              {PHASES.map(([t, d], i) => (
                <li key={t} className="relative flex gap-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sun font-head font-bold text-night">{i + 1}</span>
                  <div>
                    <h3 className="mb-1 text-xl">{t}</h3>
                    <p className="text-muted">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTOS.yogaPark} alt="Students sitting in meditation on yoga mats in a park" loading="lazy" className="mb-8 aspect-[16/9] w-full rounded-lg object-cover object-[50%_60%]" />
            <h3 className="mb-5 text-2xl text-forest">What the training covers</h3>
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {CURRICULUM.map((x) => (
                <li key={x} className="border-b border-gold/50 py-2.5">{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section tone="night">
        <h2 className="h2 mb-12 !text-white">A day in the ashram</h2>
        <ol className="grid gap-7 md:grid-cols-5 md:gap-0">
          {DAY.map(([time, what]) => (
            <li key={time} className="flex items-baseline gap-6 md:block md:border-t-2 md:border-sun md:pr-6 md:pt-5">
              <span className="w-20 shrink-0 font-head text-2xl font-extrabold text-sun md:mb-1 md:block md:text-3xl">{time}</span>
              <span className="text-lg">{what}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="white">
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTOS.ashramGarden} alt="A garden path to a yellow pavilion at the ashram" loading="lazy" className="mb-8 aspect-[3/2] w-full rounded-lg object-cover" />
            <Eyebrow>Your stay</Eyebrow>
            <h2 className="h2 mb-6">Live and train at the ashram</h2>
            <Ticks
              items={[
                "Three fresh sattvic vegetarian meals a day",
                "Spacious halls for asana and meditation",
                "Course manual, props and study materials",
                "Help with your Yoga Alliance registration",
                ...(atMadhopur ? ["Free pick-up and drop from Pathankot station and Amritsar airport"] : []),
              ]}
            />
            <Link href="/ashrams/" className="btn btn-ghost mt-8">
              About the ashrams <ArrowRight size={18} />
            </Link>
          </div>
          <div className="grid gap-8">
            {stay.map((o) => (
              <div key={o.name} className="rounded-lg bg-cream p-6 sm:p-8">
                <h3 className="text-2xl text-forest">Choose your room</h3>
                <p className="mb-5 text-muted">
                  <span>{o.name}</span> · <span>{o.next.venue}</span> · <span>{dateRange(o.next.start_date, o.next.end_date)}</span>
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
                    {o.rooms.map((r) => (
                      <tr key={r.type} className="border-t border-gold/60">
                        <th scope="row" className="py-3 font-normal">{r.type}</th>
                        <td className="py-3 pl-3 text-right text-muted">{rupees(r.perDay)}</td>
                        <td className="py-3 pl-3 text-right font-head font-bold text-forest">{rupees(r.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mb-5 mt-4 text-sm text-muted">Prices are for one bed for the whole training, with meals.</p>
                <BookButton program={toBookable(o.next)} className="btn btn-leaf">
                  Book your place <ArrowUpRight size={17} />
                </BookButton>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="Faculty" title="Who you learn from" />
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
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <Eyebrow>Our mission</Eyebrow>
            <h2 className="h2 mb-5">Your gateway to a 100-year healthy life</h2>
            <p className="lead">
              Siddharth Yogapeeth is more than a yoga school. It is a unit of Samarthguru Dhara and carries forward our founder&apos;s
              vision: to give everyone a blueprint for a hundred years of healthy, blissful living. Its teaching joins Gyan, Bhakti, Hatha
              and Karma Yoga into Sahaj Yoga, the natural path to awakening.
            </p>
          </div>
          <div className="text-[1.05rem] lg:pt-10">
            <Ticks items={WHY} />
          </div>
        </div>
      </Section>

      <Section tone="cream">
        <div className="grid gap-10 lg:grid-cols-[0.6fr_1fr] lg:gap-16">
          <div>
            <Eyebrow>Before you ask</Eyebrow>
            <h2 className="h2">Siddharth Yogapeeth FAQs</h2>
            <CtaStrip ask="Ask about teacher training" askText="Namaste, I would like to know about the yoga teacher training at Siddharth Yogapeeth." registerHref="#courses" registerLabel="See the courses" />
          </div>
          <FaqList items={FAQ} />
        </div>
      </Section>
    </>
  );
}
