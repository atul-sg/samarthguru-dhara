import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Band, CtaStrip, Eyebrow, PageHead, Section } from "@/components/ui";
import { PHOTOS } from "@/lib/site";
import { getKendraStats } from "@/lib/cal";

export const metadata: Metadata = pageMeta("/about-us/");
export const revalidate = 900;

export default async function AboutPage() {
  const stats = await getKendraStats();
  return (
    <>
      <PageHead
        crumbs={[{ label: "About us" }]}
        eyebrow="Formerly Oshodhara"
        title="About Samarthguru Dhara"
        lead="A living school of Scientific Spirituality where meditation is taught step by step, verified in experience, and carried into everyday life. Enlightenment, we hold, is not a privilege of a few — it is everyone's birthright."
      />
      <Section>
        <div className="grid grid-cols-2 gap-7 rounded-[22px] bg-sun p-10 md:grid-cols-4">
          {[
            ["70,000+", "seekers"],
            [String(stats.total), "Dhyan Kendras"],
            ["3", "residential ashrams"],
            [String(stats.countries), "countries"],
          ].map(([n, l]) => (
            <div key={l}>
              <b className="block font-head text-[clamp(2.2rem,4vw,3.2rem)] leading-none text-forest">{n}</b>
              <span className="text-ink/80">{l}</span>
            </div>
          ))}
        </div>
      </Section>
      <Section tone="cream">
        <div className="grid items-center gap-14 md:grid-cols-[0.8fr_1.2fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.portrait} alt="Samarthguru Siddharth Aulia" className="w-full rounded-t-[999px] rounded-b-lg bg-white/40 object-cover" />
          <div>
            <Eyebrow>The Master</Eyebrow>
            <h2 className="h2 mb-5">Samarthguru Siddharth Aulia</h2>
            <div className="grid gap-4 text-[1.05rem] text-muted">
              <p>
                A Spiritual Scientist who walked from the laboratory to the inner world, Samarthguru Siddharth Aulia teaches meditation the
                way a science is taught: a method, a practice, a result you can verify for yourself.
              </p>
              <p>
                He guides seekers from three Dhams — Samarthguru Dham, Murthal (Haryana), Anand Dham, Madhopur in the Himalayan foothills,
                and Karma Dham by the Ganga — and through online satsang reaching seekers in more than fifty countries.
              </p>
              <p>
                Before his spiritual mission he studied at Netarhat Residential School, took his M.Sc. and Ph.D. at the Indian School of
                Mines, Dhanbad, and served as General Manager of Coal India.
              </p>
              <p>
                His word for the way he lives and teaches is <i>Karma</i>: awakening is not escape from the world but a clearer, warmer,
                more useful life inside it.
              </p>
            </div>
            <Link href="/samarthguru-siddharth-aulia/" className="btn btn-forest mt-7">
              Read his story <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </Section>
      <Section>
        <div className="grid items-center gap-14 md:grid-cols-2">
          <div>
            <Eyebrow>The organisation</Eyebrow>
            <h2 className="h2 mb-5">Sahaj Yoga: the easy way</h2>
            <div className="grid gap-4 text-[1.05rem] text-muted">
              <p>
                Samarthguru Dhara — formerly Oshodhara — brings the four classical paths together into one practicable whole:{" "}
                <b className="text-ink">Sahaj Yoga = Gyan Yoga + Bhakti Yoga + Hath Yoga + Karma Yoga</b>. Knowing, loving,
                living healthily and doing are not four different lives; they are four faces of the same awakening.
              </p>
              <p>
                There are 28 levels of Gyan and Bhakti Yoga, 15 Hath Yoga programs and 26 Karma Yoga programs, taught online and offline, so a
                seeker anywhere can begin and keep going.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/samarthguru-sahaj-yoga/" className="btn btn-leaf">
                The 28 levels
              </Link>
              <Link href="/program-families/" className="btn btn-ghost">
                Program families
              </Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.celebrate} alt="Seekers celebrating at the Dham" loading="lazy" className="aspect-[4/5] w-full rounded-lg object-cover shadow-soft" />
        </div>
      </Section>
      <Section tone="mist">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow>Our vision</Eyebrow>
          <h2 className="h2 mb-4">Enlightenment is everyone&apos;s right</h2>
          <p className="lead mx-auto">
            Not for monks alone, not for another lifetime, not for those who leave the world. For a householder, a student, a doctor, a
            driver — here, now, with the life they already have.
          </p>
        </div>
        <div className="mx-auto mt-14 max-w-3xl text-center">
          <Eyebrow>Our methodology</Eyebrow>
          <h2 className="h2 mb-4">The four pillars of Samarthguru Dhara</h2>
          <p className="text-muted">Every practice we teach rests on four pillars. Together they help seekers move quickly and steadily on the path.</p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Meditation", "Dhyan: the mind learns to rest, and thought loses its grip."],
            ["Sakshi", "Witnessing: watching what happens without being swept into it."],
            ["Samadhi", "Absorption: the witness and the witnessed dissolve into one."],
            ["Sumiran", "Remembrance: carrying that stillness into every hour of the day."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-lg bg-white p-6 shadow-soft">
              <h3 className="serif mb-1 text-2xl font-medium italic text-forest">{t}</h3>
              <p className="text-muted">{d}</p>
            </div>
          ))}
        </div>
        <div className="flex justify-center">
          <CtaStrip />
        </div>
      </Section>
      <Section>
        <div className="mx-auto max-w-3xl">
          <Eyebrow>Our journey</Eyebrow>
          <h2 className="h2 mb-5">From one seeker&apos;s search to ashrams across India</h2>
          <div className="grid gap-4 text-[1.05rem] text-muted">
            <p>
              Samarthguru Siddharth Aulia was initiated into meditation by Osho, received the blessings of Sufi Baba Shah Qalandar, and
              was given Omkar Diksha by the divine form of Guru Nanak Dev Ji. Satori and then Enlightenment followed, and from them came
              Samarthguru Dhara.
            </p>
            <p>
              From a humble beginning it has grown into ashrams across India and a sanctuary for seekers worldwide, with step-by-step
              pathways to Satori, Self-Realisation and beyond. Our programs help turn a life of stress and complaint into one of
              gratitude, joy and peace.
            </p>
          </div>
          <blockquote className="serif mt-8 border-l border-gold pl-6 text-[clamp(1.3rem,2.2vw,1.8rem)] leading-snug text-forest">
            “Enlightenment is not something you attain; it is something you realise, something that has always been with you.”
            <footer className="mt-2 font-body text-base not-italic text-muted">Samarthguru Siddharth Aulia</footer>
          </blockquote>
        </div>
      </Section>
      <Section id="sant-sangh">
        <div className="grid items-center gap-14 md:grid-cols-2">
          <div>
            <Eyebrow>The core of the sangha</Eyebrow>
            <h2 className="h2 mb-5">Samarthguru Dhara Sant Sangh</h2>
            <p className="text-[1.05rem] text-muted">
              The Sant Sangh is the core group of Samarthguru Dhara: seekers who have completed every level of the path and taken up the life
              of a saint, sharing the teaching under Samarthguru&apos;s guidance.
            </p>
          </div>
          <div className="rounded-lg bg-cream-soft p-7">
            <Eyebrow>Seva</Eyebrow>
            <h3 className="mb-3 text-2xl">Serve with us</h3>
            <p className="mb-5 text-muted">Education, healthcare, food and green work in the villages around our ashrams, and many ways to help.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/social-initiatives/" className="btn btn-forest btn-sm">
                Social initiatives
              </Link>
              <Link href="/volunteer/" className="btn btn-ghost btn-sm">
                Volunteer
              </Link>
              <Link href="/donate/" className="btn btn-ghost btn-sm">
                Donate
              </Link>
            </div>
          </div>
        </div>
      </Section>
      <Band image={PHOTOS.murthal}>
        <Eyebrow light>Come and see</Eyebrow>
        <h2 className="h2 mb-4">Three Dhams, one path</h2>
        <p className="mb-7 text-lg text-white/85">Murthal, Madhopur and Karma welcome seekers through the year for residential retreats, satsang and silence.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/ashrams/" className="btn btn-sun">
            Our ashrams
          </Link>
          <Link href="/calendar/" className="btn btn-ghost-light">
            See the dates
          </Link>
        </div>
      </Band>
    </>
  );
}
