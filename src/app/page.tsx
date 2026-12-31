import type { Metadata } from "next";
import { ldJson, pageMeta } from "@/lib/seo";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Eye,
  Flower2,
  Globe,
  Heart,
  HandHeart,
  Infinity as InfinityIcon,
  Brain,
  Leaf,
  Building2,
  Users,
} from "lucide-react";
import { getKendras, getProgramCatalogue, getUpcoming, type Program } from "@/lib/cal";
import { FEES, getGuides } from "@/lib/guides";
import { dateRange, isoDay, parseDay, shiftDays } from "@/lib/format";
import { PHOTOS, waLink } from "@/lib/site";
import { BOOKS, FAQ_GENERAL, JOURNEY_ARTICLES, SEEKER_STORIES, articleImage, articleUrl } from "@/lib/content";
import { Eyebrow, FaqList, SectionHead } from "@/components/ui";
import { WhatsappIcon } from "@/components/SocialIcons";
import YouTube from "@/components/YouTube";
import SadhnaPreview from "@/components/home/SadhnaPreview";
import HomePrograms from "@/components/home/HomePrograms";
import HomeDiscourses from "@/components/home/HomeDiscourses";
import HomePodcasts from "@/components/home/HomePodcasts";
import CentresPreview from "@/components/home/CentresPreview";
import BookCard from "@/components/BookCard";
import BookButton from "@/components/BookButton";
import { toBookable } from "@/lib/booking";
import { getLatestXPost } from "@/lib/x-post";
import LatestXPost from "@/components/home/LatestXPost";

export const revalidate = 900;
export const metadata: Metadata = pageMeta("/");

/** The home page shows residential programmes at Murthal only, next to the online ones (owner, 2026-12-22). */
const onHome = (p: Program) => p.mode === "Online" || /murthal/i.test(p.venue + " " + p.venue_address);
/** The calendar's own category for these (owner, 2026-12-23: the beginner programs come from the schedule API). */
const BEGINNER_CATEGORY = "Program for Beginners";
const isDhyan = (p: Program) => /siddh?arth\s+dhyan\s+yog/i.test(p.title);

function MiniQuote({ light = false, story = SEEKER_STORIES[0] }: { light?: boolean; story?: (typeof SEEKER_STORIES)[number] }) {
  return (
    <figure
      className={`flex max-w-sm items-center gap-3 rounded-lg p-3 pr-5 ${light ? "bg-white shadow-soft" : "bg-black/35 backdrop-blur"}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={story.photo} alt={story.name} className="h-12 w-12 shrink-0 rounded-full object-cover" />
      <figcaption>
        <q className={`serif block text-[1.05rem] leading-snug ${light ? "text-ink" : "text-white"}`}>{story.quote}</q>
        <span className={`text-xs ${light ? "text-muted" : "text-white/75"}`}>
          {story.name} · {story.role.split(" · ")[0]}
        </span>
      </figcaption>
    </figure>
  );
}

export default async function HomePage() {
  const [{ programs, today }, { kendras }, guides, xPost, catalogue] = await Promise.all([
    getUpcoming(120),
    getKendras(),
    getGuides(),
    getLatestXPost(),
    getProgramCatalogue(),
  ]);
  const t = parseDay(today)!;
  const fresh = programs.filter((p) => p.start_date >= today && onHome(p));
  const dhyan = fresh.filter(isDhyan);
  const nextDhyan = dhyan.find((p) => p.mode === "Residential") || dhyan[0];
  const weekEnd = isoDay(shiftDays(t, 7));
  const soon = fresh.filter((p) => p.start_date <= weekEnd);
  const upcoming = soon.length >= 3 ? soon : fresh.slice(0, 18);
  // Siddharth Dhyan Yoga, the first step, leads; one of its calendar entries has no category, so it is matched by name.
  const beginnerIds = new Set(catalogue.filter((p) => p.category?.name === BEGINNER_CATEGORY).map((p) => p.id));
  const beginners = [...dhyan, ...fresh.filter((p) => beginnerIds.has(p.program_id) && !isDhyan(p))];
  const kendraCount = kendras.length || 74;
  const countries = new Set(kendras.map((k) => k.country?.id).filter((x) => x != null)).size || 6;

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className="relative flex min-h-[min(86vh,760px)] items-center overflow-hidden bg-night text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTOS.hero} alt="Samarthguru Dham, Murthal" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(33,33,33,.25)_0%,rgba(33,33,33,.55)_45%,rgba(12,30,18,.85)_100%)]" />
        <div className="wrap relative z-10 flex flex-col items-end py-24 text-right md:py-32">
          <Eyebrow light className="rise">
            Samarthguru Dhara · scientific spirituality
          </Eyebrow>
          <h1 className="h1 rise mb-5 max-w-3xl !text-white">Sahaj Yoga: the natural path to awakening</h1>
          <p className="rise mb-7 max-w-2xl text-lg text-white/85">
            Gyan, Bhakti, Hath and Karma Yoga united in one path of 28 levels, carved by the Enlightened Master Samarthguru Siddharth Aulia from
            his own inner experience — so that every seeker who practises them comes to the same experience.
          </p>
          <Link
            href="/siddharth-dhyan-yoga/"
            className="rise mb-3 inline-flex items-center gap-2 rounded-full border border-leaf/70 bg-night/60 px-4 py-2 font-head font-bold !text-white no-underline backdrop-blur hover:bg-night"
          >
            <ArrowUpRight size={16} /> Start here: Siddharth Dhyan Yoga
          </Link>
          {nextDhyan && (
            <p className="rise mb-6 text-white/90">
              Next: <b className="text-sun">{dateRange(nextDhyan.start_date, nextDhyan.end_date)}</b>,{" "}
              {nextDhyan.mode === "Online" ? "Online" : nextDhyan.venue}
            </p>
          )}
          <div className="rise flex w-full flex-wrap items-center justify-end gap-6">
            <div className="flex flex-col items-end gap-2">
              {nextDhyan ? (
                <BookButton program={toBookable(nextDhyan)} className="btn btn-leaf">
                  Book this programme <ArrowUpRight size={18} />
                </BookButton>
              ) : (
                <Link href="/upcoming-program/" className="btn btn-leaf">
                  Book this programme <ArrowUpRight size={18} />
                </Link>
              )}
              <Link href="/upcoming-program/" className="text-sm !text-white underline underline-offset-4">
                Explore all programmes
              </Link>
            </div>
            <MiniQuote />
          </div>
        </div>
      </section>

      {/* ---------- what is Sahaj Yoga ---------- */}
      <section className="relative overflow-hidden bg-forest py-20 text-white">
        <div className="wrap">
          <Eyebrow light>Sahaj Yoga, and how Samarthguru guides you</Eyebrow>
          <h2 className="h2 mb-4 !text-white">What is Sahaj Yoga?</h2>
          <p className="serif mb-10 max-w-4xl text-[clamp(1.4rem,2.6vw,2rem)] leading-snug">
            The natural path to awakening: <span className="text-sun">Gyan, Bhakti, Hath and Karma Yoga united in one practicable way</span>,
            carved by Samarthguru Siddharth Aulia from his own inner experience.
          </p>
          <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { icon: Brain, t: "Gyan Yoga", d: "Enlightened living: seeing what is, in your own experience rather than in belief." },
                  { icon: Heart, t: "Bhakti Yoga", d: "Devotional living: that seeing ripening into love and remembrance." },
                  { icon: Leaf, t: "Hath Yoga", d: "Healthy living: body, mind and soul kept well." },
                  { icon: HandHeart, t: "Karma Yoga", d: "Proactive living: the same awakening carried into everything you do." },
                ].map(({ icon: Icon, t, d }) => (
                  <div key={t} className="rounded-lg border border-white/15 bg-white/5 p-5">
                    <Icon size={20} className="mb-3 text-sun" />
                    <h3 className="mb-1 text-base !text-white">{t}</h3>
                    <p className="text-[0.92rem] text-white/80">{d}</p>
                  </div>
                ))}
              </div>
              <div className="my-8 grid grid-cols-2 gap-6">
                {[
                  ["28", "levels of Gyan and Bhakti Yoga"],
                  ["41", "Hath and Karma Yoga programmes"],
                ].map(([n, l]) => (
                  <div key={l} className="border-t-2 border-sun pt-3">
                    <b className="block font-head text-5xl text-sun">{n}</b>
                    <span className="text-white/85">{l}</span>
                  </div>
                ))}
              </div>
              <Link href="/samarthguru-sahaj-yoga/" className="btn btn-sun">
                Discover the Sahaj Yoga path <ArrowRight size={18} />
              </Link>
            </div>
            <div>
              <YouTube id="iSaGq1zYYJk" title="What is Sahaj Yoga? — Samarthguru Dhara" thumb={PHOTOS.sahajVideo} caption="Samarthguru Dhara" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- the guru ---------- */}
      <section className="section bg-sun">
        <div className="wrap grid items-center grid-cols-1 gap-12 md:grid-cols-[0.9fr_1.1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.guru} alt="Samarthguru Siddharth Aulia" loading="lazy" className="aspect-[4/5] w-full rounded-t-[999px] rounded-b-lg object-cover shadow-soft" />
          <div className="min-w-0">
            <Eyebrow>Guided by the wisdom of</Eyebrow>
            <h2 className="h2 mb-5 !text-ink">Samarthguru Siddharth Aulia</h2>
            <div className="grid gap-4 text-[1.05rem] text-ink/85">
              <p>
                The founder of Samarthguru Dhara: an Enlightened Master, Spiritual Scientist, Mystic, Siddha Yogi, Poet and Author whose
                teachings have touched seekers around the world.
              </p>
              <p>
                Born Virendra Kumar Singh on 23 September 1942 in Karma, Bihar, he studied at the prestigious Netarhat Residential School,
                then earned his M.Sc., AISM and Ph.D. from IIT (Indian School of Mines), Dhanbad. He completed a Senior Executive Course at
                Manchester Business School, UK, worked as a lecturer and author in Geology (his book Koyle Ki Gaveshna earned the Indira
                Gandhi Award, 1984) and served as General Manager at Coal India Ltd. until 2002.
              </p>
              <p>
                His wisdom unites Gyan Yoga (Knowledge), Bhakti Yoga (Devotion), Hath Yoga (Health) and Karma Yoga (Action), together known as Sahaj Yoga, the
                natural path to awakening. His vision is to make Sanatan Dharma, the eternal path of truth and peace, accessible to all.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/samarthguru-siddharth-aulia/" className="btn btn-forest">
                His journey
              </Link>
              <Link href="/siddharth-dhyan-yoga/" className="btn btn-ghost">
                Learn with him
              </Link>
            </div>
            <LatestXPost post={xPost} />
          </div>
        </div>
      </section>

      {/* ---------- video discourses ---------- */}
      <HomeDiscourses />

      {/* ---------- podcasts ---------- */}
      <HomePodcasts />

      {/* ---------- how Samarthguru guides you ---------- */}
      <section className="section bg-white">
        <div className="wrap">
          <Eyebrow>The method</Eyebrow>
          <h2 className="h2 mb-4 text-balance">How Samarthguru Guides You on the Path of Sahaj Yoga</h2>
          <p className="mb-10 max-w-3xl text-lg text-muted">
            Samarthguru guides you through <mark className="bg-sun/50 px-1 text-ink">Scientific Spirituality</mark>: ancient wisdom with modern
            scientific method, verified in your own experience rather than believed. Enlightenment is not for a few; it is the right of
            every human being.
          </p>
          <p className="eyebrow">The 4 pillars of the practice</p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Flower2, t: "Meditation", d: "The gateway to peace, mindfulness and spiritual growth." },
              { icon: Eye, t: "Sakshi (Witnessing)", d: "Learning to observe thoughts and emotions with clarity." },
              { icon: InfinityIcon, t: "Samadhi (Union)", d: "Deep union with the Divine through higher states of meditation." },
              { icon: Heart, t: "Sumiran", d: "Staying grounded in Divine Remembrance throughout daily life." },
            ].map(({ icon: Icon, t, d }, i) => (
              <div key={t} className="rounded-lg bg-cream-soft p-6 shadow-soft">
                <div className="mb-4 flex items-center justify-between">
                  <span className="grid h-[54px] w-[54px] place-items-center rounded-full border border-gold bg-cream text-forest">
                    <Icon size={24} />
                  </span>
                  <span className="font-head text-3xl font-extrabold text-sun">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mb-1.5 text-lg">{t}</h3>
                <p className="text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- begin your journey ---------- */}
      <section className="section bg-cream">
        <div className="wrap">
          <SectionHead center eyebrow="Four simple steps" title="Begin your journey" lead="Where to start, and what comes after it, on the Sahaj Yoga path." />
          <ol className="mx-auto grid max-w-4xl gap-6">
            {[
              {
                t: "Start with Siddharth Dhyan Yoga",
                d: "Level 1 of Sahaj Yoga and the free entry program: 3 days at the ashram or 6 days online. No experience needed.",
                dates: true,
                href: "/siddharth-dhyan-yoga/",
              },
              {
                t: "Continue on the Gyan Yoga levels 1–14",
                d: "Level by level through sound, light, elixir and word to Adwait, Kaivalya and Nirvaan, each with its Essential Pragya wisdom program alongside it.",
                href: "/samarthguru-sahaj-yoga/",
              },
              {
                t: "Enter the path of devotion (levels 15–28)",
                d: "Open after all 14 Gyan Yoga levels are complete: Sumiran deepens into Pad, and Pad into Charaiveti.",
                href: "/samarthguru-sahaj-yoga/?tab=bhakti",
              },
              {
                t: "Live it daily through Sumiran and your Dhyan Kendra",
                d: "Carry the practice into every hour through Sumiran, and sit with other seekers at the Dhyan Kendra near you.",
                href: "/centres/",
              },
            ].map((s, i) => (
              <li key={s.t} className="grid gap-5 rounded-lg bg-white p-6 shadow-soft sm:grid-cols-[64px_1fr]">
                <span className="serif grid h-16 w-16 place-items-center rounded-full bg-forest text-3xl text-sun">{i + 1}</span>
                <div>
                  <h3 className="mb-1.5 text-xl">
                    <Link href={s.href} className="text-ink no-underline hover:text-forest">
                      {s.t}
                    </Link>
                  </h3>
                  <p className="text-muted">{s.d}</p>
                  {s.dates && dhyan.length > 0 && (
                    <ul className="my-3 grid gap-1 text-[0.95rem]">
                      {dhyan.slice(0, 3).map((p) => (
                        <li key={p.code} className="flex items-center gap-2">
                          <CalendarDays size={16} className="text-forest" />
                          <Link href={`/upcoming-program/${p.slug}/`}>
                            {dateRange(p.start_date, p.end_date)} · {p.mode}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <Link href={i === 0 && nextDhyan ? `/upcoming-program/${nextDhyan.slug}/` : "/upcoming-program/"} className="btn btn-leaf btn-sm">
                      Book <ArrowRight size={16} />
                    </Link>
                    <a href={waLink(`Namaste, I would like to know more about: ${s.t}`)} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 font-head text-sm font-semibold">
                      <WhatsappIcon width={16} height={16} /> Ask on WhatsApp
                    </a>
                  </div>
                  {i === 0 && (
                    <div className="mt-4">
                      <MiniQuote light story={SEEKER_STORIES[1]} />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- the path to Param Pad ---------- */}
      <SadhnaPreview />

      {/* ---------- spiritual guide: a dark band so it stands out between the light sections ---------- */}
      <section className="relative overflow-hidden bg-night py-20 text-white">
        <div aria-hidden className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-sun/15 blur-3xl" />
        <div aria-hidden className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-leaf/20 blur-3xl" />
        <div className="wrap relative">
          <div className="grid items-center gap-12 md:grid-cols-[0.85fr_1.15fr]">
            <div className="relative mx-auto w-full max-w-[400px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PHOTOS.candle}
                alt="Samarthguru Siddharth Aulia"
                loading="lazy"
                className="aspect-[4/5] w-full rounded-b-lg rounded-t-[999px] border-4 border-sun/80 object-cover shadow-2xl"
              />
              <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-sun px-5 py-2 font-head text-sm font-bold text-ink shadow-soft">
                New · One-to-one on Zoom
              </span>
            </div>
            <div>
              <Eyebrow light>Personal guidance on your Sadhana</Eyebrow>
              <h2 className="h2 mb-5 !text-white">Connect with Your Spiritual Guide</h2>
              <p className="text-[1.12rem] leading-relaxed text-white/85">
                Have doubts or feel confused while practising the Sahaj Yoga path? Connect one-on-one with a dedicated Spiritual Guide
                assigned by Samarthguru. Receive personal guidance and clarity at every step, so your Sadhana journey continues to grow and
                deepen.
              </p>
              <div className="mt-7 flex items-center gap-4">
                <div className="flex -space-x-3">
                  {guides.map((g) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={g.slug} src={g.photo} alt={g.name} loading="lazy" className="h-14 w-14 rounded-full border-[3px] border-night bg-white object-cover object-top" />
                  ))}
                </div>
                <p className="text-sm leading-snug text-white/75">
                  <b className="font-head text-base text-sun">Acharya {guides.map((g) => g.name.replace(/^Acharya\s+/, "")).join(", ").replace(/, ([^,]*)$/, " and $1")}</b>
                  <br />
                  Senior Acharyas chosen by Samarthguru
                </p>
              </div>
              <div className="mt-6 grid max-w-md grid-cols-2 gap-3">
                <div className="rounded-lg bg-white/10 px-4 py-3 ring-1 ring-white/15">
                  <p className="text-xs uppercase tracking-wide text-white/60">First consultation</p>
                  <p className="font-head text-xl font-bold">₹{FEES.new.INR.toLocaleString("en-IN")} <span className="text-sm font-semibold text-white/60">or ${FEES.new.USD}</span></p>
                </div>
                <div className="rounded-lg bg-white/10 px-4 py-3 ring-1 ring-white/15">
                  <p className="text-xs uppercase tracking-wide text-white/60">Follow-up</p>
                  <p className="font-head text-xl font-bold">₹{FEES.followup.INR.toLocaleString("en-IN")} <span className="text-sm font-semibold text-white/60">or ${FEES.followup.USD}</span></p>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/spiritual-guide/#book" className="btn btn-sun">
                  Book a consultation <ArrowRight size={18} />
                </Link>
                <Link href="/spiritual-guide/" className="btn btn-ghost-light">
                  Meet the Acharyas
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- upcoming programmes ---------- */}
      <section className="section bg-mist">
        <div className="wrap">
          <SectionHead
            eyebrow="Walk the path with us"
            title="Upcoming programmes"
            lead={soon.length >= 3 ? "Starting in the next 7 days." : "The next programmes on the calendar."}
            action={
              <Link href="/upcoming-program/" className="btn btn-ghost">
                See all programs <ArrowRight size={18} />
              </Link>
            }
          />
          <HomePrograms programs={upcoming} today={today} />
          <div className="mt-10 text-center">
            <Link href="/calendar/" className="btn btn-forest">
              <CalendarDays size={18} /> See full calendar
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- program tracks ---------- */}
      <section className="section bg-cream">
        <div className="wrap">
          <SectionHead
            center
            eyebrow="From your first breath to Samadhi"
            title="Transformative Programs for Every Soul"
            lead="Samarthguru Dhara offers programs for every stage of your journey, from beginner to advanced. Each one is designed to bring harmony, peace and bliss."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { img: PHOTOS.dhyanOutdoor, t: "Advanced Meditation", d: "Explore deeper layers of your consciousness with advanced practices.", cta: "Explore advanced meditation programmes", href: "/samarthguru-sahaj-yoga/" },
              { img: PHOTOS.healthGarden, t: "Holistic Health Programs", d: "Transform your physical, mental and emotional health through Ayurveda, Mudra healing, nature healing and more.", cta: "Explore health & healing programmes", href: "/health-healing/" },
              { img: PHOTOS.corporateWellness, t: "Corporate Wellness Programs", d: "Reduce stress and increase clarity and productivity at work.", cta: "Explore corporate wellness programmes", href: "/program-families/#corporate" },
              { img: PHOTOS.motherChild, t: "Relationship & Parenting", d: "Build nurturing, compassionate family and personal bonds.", cta: "Explore family & parenting programmes", href: "/relationship-and-parenting/" },
            ].map((c) => (
              <Link key={c.t} href={c.href} className="card card-link no-underline">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.img} alt={c.t} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <h3 className="text-lg">{c.t}</h3>
                  <p className="flex-1 text-[0.95rem] text-muted">{c.d}</p>
                  <span className="mt-2 inline-flex items-center gap-1.5 font-head text-sm font-bold text-forest">
                    {c.cta} <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- programs for beginners ---------- */}
      {beginners.length > 0 && (
        <section className="section bg-white">
          <div className="wrap">
            <SectionHead
              eyebrow="New to meditation? Start here"
              title="Programs for Beginners"
              lead="No experience needed. Begin with Siddharth Dhyan Yoga, or join a retreat or a live online meditation."
              action={
                <Link href="/upcoming-program/" className="btn btn-ghost">
                  See all programs <ArrowRight size={18} />
                </Link>
              }
            />
            <HomePrograms programs={beginners} today={today} />
          </div>
        </section>
      )}

      {/* ---------- seekers' stories ---------- */}
      <section className="section bg-mist">
        <div className="wrap">
          <SectionHead
            eyebrow="Seekers' stories"
            title="What changed, in their own words"
            action={
              <Link href="/gallery/#stories" className="btn btn-ghost">
                See all stories <ArrowRight size={18} />
              </Link>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SEEKER_STORIES.map((s) => (
              <article key={s.name} className="card">
                <YouTube id={s.video} title={`${s.name}: ${s.quote}`} thumb={s.photo} className="aspect-[4/3]" />
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <h3 className="text-lg">{s.name}</h3>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">{s.role}</p>
                  <q className="serif text-[1.2rem] leading-snug text-forest">{s.quote}</q>
                  <p className="text-[0.92rem] text-muted">{s.summary}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- ashrams & centres ---------- */}
      <section className="section bg-cream">
        <div className="wrap">
          <SectionHead
            eyebrow="Come and sit with us"
            title="The ashram and the centres"
            lead="Three residential ashrams — Murthal, Karma and Madhopur — and a Dhyan Kendra in towns across India and abroad, where seekers meet for meditation and satsang."
            action={
              <Link href="/ashrams/" className="btn btn-ghost">
                Our ashrams <ArrowRight size={18} />
              </Link>
            }
          />
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.3fr]">
            <div className="grid gap-6 rounded-[22px] bg-sun p-10">
              {[
                { icon: Users, n: "70000+", l: "Seekers worldwide" },
                { icon: Globe, n: String(kendraCount), l: `Dhyan Kendras in ${countries} countries` },
                { icon: Building2, n: "3", l: "Residential ashrams across India" },
              ].map(({ icon: Icon, n, l }) => (
                <div key={l} className="flex items-center gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-white/60 text-forest">
                    <Icon size={22} />
                  </span>
                  <div>
                    <b className="block font-head text-4xl leading-none text-forest">{n}</b>
                    <span className="text-ink/80">{l}</span>
                  </div>
                </div>
              ))}
              <Link href="/centres/" className="btn btn-forest w-fit">
                All centres <ArrowRight size={18} />
              </Link>
            </div>
            <div>
              <h3 className="mb-4 text-2xl text-forest">{kendraCount} Dhyan Kendras</h3>
              <CentresPreview kendras={kendras} />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- books ---------- */}
      <section className="section bg-cream-soft">
        <div className="wrap">
          <SectionHead
            eyebrow="Wisdom you can hold"
            title="Books by Samarthguru"
            action={
              <Link href="/books-catalog/" className="btn btn-sun">
                <BookOpen size={18} /> Our books
              </Link>
            }
          />
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {BOOKS.slice(0, 5).map((b) => (
              <BookCard key={b.code} book={b} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FAQ (also as FAQPage data, as on the old home page) ---------- */}
      <section className="section bg-cream">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={ldJson({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ_GENERAL.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          })}
        />
        <div className="wrap max-w-4xl">
          <SectionHead
            eyebrow="Questions seekers ask"
            title="Frequently asked questions"
            action={
              <Link href="/frequently-asked-questions/" className="btn btn-ghost">
                All questions <ArrowRight size={18} />
              </Link>
            }
          />
          <FaqList items={FAQ_GENERAL} />
        </div>
      </section>

      {/* ---------- blog ---------- */}
      <section className="section bg-white">
        <div className="wrap">
          <SectionHead
            eyebrow="From the blog"
            title="Guidance for Your Journey"
            lead="Wisdom on meditation, devotion, family and living well — written for seekers walking the path today."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {JOURNEY_ARTICLES.map(([slug, title, date]) => (
              <a key={slug} href={articleUrl(slug)} className="card card-link no-underline">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={articleImage(slug)} alt={title} loading="lazy" className="aspect-[342/252] w-full object-cover" />
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <span className="text-xs font-bold uppercase tracking-widest text-forest">{date}</span>
                  <h3 className="flex-1 text-lg">{title}</h3>
                  <span className="inline-flex items-center gap-1 font-head text-sm font-bold text-forest">
                    Read more <ArrowUpRight size={15} />
                  </span>
                </div>
              </a>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/wisdom/" className="btn btn-ghost">
              All articles
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- closing call to action ---------- */}
      <section className="relative flex min-h-[460px] items-center overflow-hidden bg-night text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTOS.lake} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(12,30,18,.85)_0%,rgba(33,33,33,.55)_55%,rgba(33,33,33,.25)_100%)]" />
        <div className="wrap relative z-10 py-24">
          <Eyebrow light>Come as you are</Eyebrow>
          <h2 className="h1 mb-4 max-w-2xl !text-white">Your first step is a breath.</h2>
          <p className="mb-8 max-w-xl text-lg text-white/85">Join a program at the ashram or from home. Our team will guide you from there.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/upcoming-program/" className="btn btn-forest">
              Book now
            </Link>
            <a href={waLink()} target="_blank" rel="noopener" className="btn btn-ghost-light">
              <WhatsappIcon /> WhatsApp us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
