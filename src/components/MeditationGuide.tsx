import Link from "next/link";
import { ArrowDown, ArrowRight, Play, X } from "lucide-react";
import { CtaStrip, Eyebrow, FaqList, Section, SectionHead, Ticks } from "@/components/ui";
import FreeMeditations from "@/components/FreeMeditations";
import PhotoHero from "@/components/PhotoHero";
import { WhatsappIcon } from "@/components/SocialIcons";
import YouTube from "@/components/YouTube";
import { slugify } from "@/lib/format";
import { PHOTOS, waLink } from "@/lib/site";
import { SITE_URL, ldJson } from "@/lib/seo";
import { MEDITATION_GUIDES, guidePath, guideVideos, type Guide, type GuideSection } from "@/lib/meditation-guides";

const absolute = (url: string) => new URL(url, `${SITE_URL}/`).href;

const structured = (g: Guide) => [
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.h1,
    name: g.title,
    description: g.description,
    image: absolute(PHOTOS[g.photo]),
    datePublished: g.updated,
    dateModified: g.updated,
    url: SITE_URL + guidePath(g),
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    about: { "@id": `${SITE_URL}/samarthguru-siddharth-aulia/#person` },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: g.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  },
  ...guideVideos(g).map((v, i) => ({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: g.practices?.[i]?.p ?? `A discourse by Samarthguru Siddharth Aulia: ${v.title}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
    uploadDate: v.uploaded,
    embedUrl: `https://www.youtube.com/embed/${v.id}`,
  })),
];

export function GuideCards({ guides, columns = 3 }: { guides: Guide[]; columns?: 2 | 3 | 4 }) {
  return (
    <div className={`grid gap-6 sm:grid-cols-2 ${{ 2: "", 3: "lg:grid-cols-3", 4: "xl:grid-cols-4" }[columns]}`}>
      {guides.map((g) => (
        <Link key={g.slug} href={guidePath(g)} className="card card-link group no-underline">
          <div className="aspect-[3/2] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTOS[g.photo]} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          </div>
          <div className="flex flex-1 flex-col gap-2 border-t-4 border-sun p-6">
            <h3 className="text-xl">{g.h1}</h3>
            <p className="flex-1 text-muted">{g.card}</p>
            <span className="mt-2 inline-flex items-center gap-1 font-head font-bold text-forest">
              Read the guide <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

/** The way from a guide to the first program. */
export function BeginProgram() {
  return (
    <Section tone="cream">
      <div className="grid overflow-hidden rounded-lg bg-white shadow-soft lg:grid-cols-[0.8fr_1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTOS.dhyanHall} alt="A seeker in meditation during a program" loading="lazy" className="h-60 w-full object-cover object-[50%_60%] lg:h-full" />
        <div className="p-7 md:p-12">
          <Eyebrow>Learn with a guide</Eyebrow>
          <h2 className="h2 mb-4">Begin with Siddharth Dhyan Yoga</h2>
          <p className="lead">Learn to meditate in three days at an ashram or six days online. No experience is needed.</p>
          <CtaStrip registerHref="/siddharth-dhyan-yoga/" registerLabel="See the program" />
        </div>
      </div>
    </Section>
  );
}

/** "38:03", for the place in a video where a practice begins. */
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** "Name: text" in two. */
const named = (item: string): [string, string] | null => {
  const at = item.indexOf(": ");
  return at > 0 && at < 60 ? [item.slice(0, at), item[at + 2].toUpperCase() + item.slice(at + 3)] : null;
};

/** Steps along a golden line. */
function Steps({ items, light = false }: { items: string[]; light?: boolean }) {
  return (
    <ol>
      {items.map((t, i) => (
        <li key={t} className="relative flex gap-5 pb-7 last:pb-0">
          {i < items.length - 1 && <span aria-hidden className={`absolute bottom-0 left-[21px] top-0 w-0.5 ${light ? "bg-sun/40" : "bg-sun-soft"}`} />}
          <span className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full font-head text-lg font-extrabold ${light ? "bg-sun text-night" : "bg-forest text-white"}`}>{i + 1}</span>
          <p className={`pt-2 text-[1.05rem] ${light ? "text-white/95" : "text-muted"}`}>{t}</p>
        </li>
      ))}
    </ol>
  );
}

/** From the root to the crown, in the colours the guide names. */
const CHAKRAS = ["#d6322f", "#ef7d22", "#f2b61c", "#2f9e4f", "#2f7fd1", "#3f3d9e", "#8a45b5"];

function Cards({ s }: { s: GuideSection }) {
  const items = s.list!.map((t) => named(t)!);
  if (s.look === "chakras")
    return (
      <ul className="overflow-hidden rounded-lg bg-white shadow-soft">
        {items.map(([name, text], i) => (
          <li key={name} className="grid grid-cols-[auto_1fr] items-center gap-x-5 border-b border-line px-6 py-4 last:border-0 sm:grid-cols-[auto_15rem_1fr] md:px-8">
            <span aria-hidden className="row-span-2 h-9 w-9 rounded-full sm:row-span-1" style={{ background: CHAKRAS[i], boxShadow: `0 0 0 6px ${CHAKRAS[i]}26` }} />
            <h3 className="text-lg">{name}</h3>
            <p className="text-muted">{text}</p>
          </li>
        ))}
      </ul>
    );
  if (s.look === "times")
    return (
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([name, text]) => (
          <li key={name} className="rounded-lg border-t-4 border-sun bg-white p-6 shadow-soft">
            <h3 className="mb-2 text-base !text-muted">{name}</h3>
            <p className="font-head text-xl font-bold leading-snug text-forest">{text}</p>
          </li>
        ))}
      </ul>
    );
  const columns = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5", 6: "lg:grid-cols-3" }[items.length] ?? "lg:grid-cols-3";
  return (
    <ul className={`grid gap-x-10 gap-y-9 sm:grid-cols-2 ${columns}`}>
      {items.map(([name, text]) => (
        <li key={name} className="border-t-2 border-sun pt-5">
          <h3 className="mb-2 text-lg">{name}</h3>
          <p className="text-muted">{text}</p>
        </li>
      ))}
    </ul>
  );
}

const Texts = ({ items, light = false }: { items?: string[]; light?: boolean }) =>
  items?.map((t) => (
    <p key={t} className={`mb-4 text-[1.08rem] last:mb-0 ${light ? "text-white/90" : "text-muted"}`}>
      {t}
    </p>
  ));

/** A heading on the left, its text or list on the right. */
function Row({ s }: { s: GuideSection }) {
  return (
    <div id={slugify(s.h)} className="grid scroll-mt-28 gap-5 border-t border-gold/50 py-12 first:border-0 first:pt-0 last:pb-0 lg:grid-cols-[0.65fr_1fr] lg:gap-16">
      <h2 className="text-forest" style={{ fontSize: "clamp(1.55rem, 2.6vw, 2.1rem)" }}>
        {s.h}
      </h2>
      <div>
        <Texts items={s.p} />
        {s.list && (
          <div className={`rounded-lg bg-white p-6 text-[1.05rem] text-muted shadow-soft md:p-8 ${s.p ? "mt-6" : ""}`}>
            {s.look === "avoid" ? (
              <ul className="grid gap-4">
                {s.list.map((t) => (
                  <li key={t} className="flex gap-3.5">
                    <span aria-hidden className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sun text-night">
                      <X size={13} strokeWidth={3} />
                    </span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <Ticks items={s.list} />
            )}
          </div>
        )}
        {s.after && <p className="mt-6 text-[1.05rem] text-muted">{s.after}</p>}
      </div>
    </div>
  );
}

const isCards = (s: GuideSection) => !!s.list && s.list.every(named);

/** The sections as bands of colour: texts together, cards on their own, and steps on green. */
function Bands({ sections, start }: { sections: GuideSection[]; start: boolean }) {
  const bands: GuideSection[][] = [];
  for (const s of sections) {
    const own = isCards(s) || !!s.steps;
    const last = bands.at(-1);
    if (own || !last || isCards(last[0]) || last[0].steps) bands.push([s]);
    else last.push(s);
  }
  let night = false;
  let before = "plain";
  return bands.map((band, i) => {
    const [s] = band;
    if (s.steps) {
      const dark = !night;
      night = true;
      before = dark ? "night" : before === "cream" ? "white" : "cream";
      return (
        <Section key={s.h} id={slugify(s.h)} tone={before as "night"} className="scroll-mt-16">
          <div className="grid gap-9 lg:grid-cols-[0.65fr_1fr] lg:gap-16">
            <div>
              <h2 className={`h2 mb-5 ${dark ? "!text-white" : ""}`}>{s.h}</h2>
              <Texts items={s.p} light={dark} />
            </div>
            <div>
              <Steps items={s.steps} light={dark} />
              {s.after && <p className={`mt-8 border-t pt-6 ${dark ? "border-white/25 text-white/85" : "border-gold/50 text-muted"}`}>{s.after}</p>}
            </div>
          </div>
        </Section>
      );
    }
    if (isCards(s)) {
      before = before === "cream" ? "white" : "cream";
      // Straight after the header the first block lies on the page's own background.
      return (
        <Section key={s.h} id={slugify(s.h)} tone={i === 0 && start ? "plain" : (before as "cream")} className="scroll-mt-16">
          <div className="mb-10 max-w-3xl">
            <h2 className="h2 mb-4">{s.h}</h2>
            <Texts items={s.p} />
          </div>
          <Cards s={s} />
          {s.after && <p className="mt-9 max-w-3xl text-[1.05rem] text-muted">{s.after}</p>}
        </Section>
      );
    }
    before = "plain";
    return (
      <Section key={s.h}>
        {band.map((x) => (
          <Row key={x.h} s={x} />
        ))}
      </Section>
    );
  });
}

export default function MeditationGuide({ guide: g }: { guide: Guide }) {
  const wisdom = g.section === "wisdom";
  const more = g.related.map((slug) => MEDITATION_GUIDES.find((x) => x.slug === slug)!);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(structured(g))} />
      <PhotoHero
        crumbs={[wisdom ? { label: "Wisdom", href: "/wisdom/" } : { label: "Meditation guides", href: "/meditation/" }, { label: g.h1 }]}
        eyebrow={wisdom ? "Wisdom" : "Meditation guide"}
        title={g.h1}
        image={PHOTOS[g.photo]}
        imageAlt={g.photoAlt}
      >
        <p>{g.answer}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {g.practices ? (
            <a href={`#${slugify(g.practices[0].h)}`} className="btn btn-sun">
              <Play size={17} fill="currentColor" /> Start the first practice
            </a>
          ) : (
            <a href="#watch" className="btn btn-sun">
              <Play size={17} fill="currentColor" /> Watch the discourses
            </a>
          )}
          <a href={waLink()} target="_blank" rel="noopener" className="btn btn-ghost-light">
            <WhatsappIcon /> Ask on WhatsApp
          </a>
        </div>
      </PhotoHero>

      <div className="wrap relative z-10 -mt-20">
        <nav aria-label="In this guide" className="rounded-lg bg-white p-6 shadow-soft md:p-8">
          <p className="mb-3 font-head font-bold text-ink">In this guide</p>
          <ul className={`grid gap-x-8 sm:grid-cols-2 ${g.practices ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {(g.practices ?? g.sections).map((s) => (
              <li key={s.h}>
                <a href={`#${slugify(s.h)}`} className="flex h-full items-start gap-2.5 border-t border-line py-3 font-head font-semibold no-underline hover:text-night">
                  <ArrowDown size={17} className="mt-1 shrink-0 text-gold" />
                  <span>
                    <span className="block">{s.h}</span>
                    {"length" in s && <span className="block font-body text-sm font-normal text-muted">{s.length}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {g.practices && <FreeMeditations />}

      {g.practices && (
        <Section>
          <div className="grid gap-8">
            {g.practices.map(({ h, length, p, steps, video }, i) => (
              <article key={h} id={slugify(h)} className="grid scroll-mt-28 items-start gap-8 rounded-lg bg-white p-5 shadow-soft md:p-8 lg:grid-cols-2 lg:gap-12">
                <div className={i % 2 ? "lg:order-2" : ""}>
                  <YouTube id={video.id} title={h} start={video.start} copy />
                  <p className="mt-3 text-sm text-muted">
                    <span>From the discourse:</span> <span>{video.title}</span>
                    {video.start !== undefined && (
                      <>
                        {" · "}
                        <span>The practice begins at</span> {clock(video.start)}
                      </>
                    )}
                  </p>
                </div>
                <div>
                  <p className="serif mb-1 text-xl text-forest">{length}</p>
                  <h2 className="mb-3 text-forest" style={{ fontSize: "clamp(1.55rem, 2.6vw, 2.1rem)" }}>
                    {h}
                  </h2>
                  <p className="mb-6 text-muted">{p}</p>
                  <Steps items={steps} />
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      <Bands sections={g.sections} start={!g.practices} />

      <section className="bg-sun py-14">
        <div className="wrap flex flex-col items-center gap-7 text-center md:flex-row md:gap-12 md:text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.guruSmiling} alt="Samarthguru Siddharth Aulia" loading="lazy" className="h-36 w-36 shrink-0 rounded-full border-4 border-white object-cover object-[50%_15%] shadow-soft md:h-44 md:w-44" />
          <div>
            <p className="serif mb-4 text-[1.7rem] leading-snug text-ink md:text-[2.3rem]">{g.thought}</p>
            <Link href="/samarthguru-siddharth-aulia/" className="font-head font-bold text-night">
              Samarthguru Siddharth Aulia
            </Link>
          </div>
        </div>
      </section>

      {g.videos.length > 0 && (
        <Section tone="night" id="watch" className="scroll-mt-16">
          <div className={g.videos.length === 1 ? "grid items-center gap-x-16 lg:grid-cols-[0.65fr_1fr]" : ""}>
            <SectionHead light eyebrow="Watch" title="Hear it from Samarthguru" lead="This guide is drawn from these discourses." />
            <div className={g.videos.length === 1 ? "" : `grid gap-x-7 gap-y-9 sm:grid-cols-2 ${{ 2: "", 4: "" }[g.videos.length] ?? "lg:grid-cols-3"}`}>
              {g.videos.map((v) => (
                <div key={v.id}>
                  <YouTube id={v.id} title={v.title} start={v.start} copy />
                  <h3 className="mt-4 text-lg !text-white">{v.title}</h3>
                </div>
              ))}
            </div>
          </div>
        </Section>
      )}

      <Section>
        <div className="grid gap-8 lg:grid-cols-[0.65fr_1fr] lg:gap-16">
          <div>
            <Eyebrow>Questions</Eyebrow>
            <h2 className="h2 mb-6">Questions seekers ask</h2>
            {g.caution && <p className="rounded-lg border-l-4 border-sun bg-cream p-5 text-[0.98rem] text-ink/80">{g.caution}</p>}
          </div>
          <div>
            <FaqList items={g.faq} />
          </div>
        </div>
      </Section>

      <BeginProgram />

      <Section>
        <SectionHead title={wisdom ? "More guides" : "More meditation guides"} />
        <GuideCards guides={more} />
      </Section>
    </>
  );
}
