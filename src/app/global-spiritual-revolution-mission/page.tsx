import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ldJson, pageMeta } from "@/lib/seo";
import { Crumbs, Eyebrow, FaqList, Section, SectionHead } from "@/components/ui";
import InquiryButton from "@/components/gsrm/InquiryButton";
import ProgramFilter from "@/components/gsrm/ProgramFilter";
import { GSRM_PROGRAMS } from "@/lib/gsrm";

export const metadata: Metadata = pageMeta("/global-spiritual-revolution-mission/");

const PARTNERS = [
  {
    name: "Samarthguru Dhara",
    text: "Brings the science of spiritual awakening, blending meditation, witnessing (Sakshi), and practical wisdom to make inner peace and self-realisation accessible to seekers worldwide.",
    tags: "Meditation · Witnessing · Self-Realisation",
  },
  {
    name: "Indian Institute of Yoga and Management (IIYM)",
    text: "Bridges ancient yogic practices with modern management skills to foster emotional resilience, clarity, and well-being across government ministries, corporations, and educational institutions.",
    tags: "Yoga · Management · Institutional Well-Being",
    href: "https://iiym.org/",
  },
];

const FAQ: [string, string][] = [
  [
    "Who launched the Global Spiritual Revolution Mission (GSRM)?",
    "GSRM is a joint initiative of Samarthguru Dhara and the Indian Institute of Yoga and Management (IIYM), combining scientific spirituality with modern management and yogic expertise.",
  ],
  [
    "Can organizations or institutions host customized GSRM sessions?",
    "Yes. Programs such as Stress Management, Mental Health Management, and Pragyacharya are tailored for corporate teams, government departments, schools, and universities. Reach out via our inquiry form to discuss scheduling and group formats.",
  ],
  [
    "Do participants need prior experience with yoga or meditation?",
    "No prior experience is required. All four programs are designed to be simple, practical, and welcoming for complete beginners as well as experienced practitioners.",
  ],
  [
    "Are these programs available both in India and internationally?",
    "Yes. Under GSRM, programs such as Mental Health Management are actively conducted for participants across India and abroad, reaching seekers, students, educators, and professionals worldwide.",
  ],
];

/** The lotus drawn in thin lines behind the header. */
function Lotus() {
  const turns = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg
      viewBox="-300 -300 600 600"
      fill="none"
      stroke="currentColor"
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/2 w-[900px] max-w-none -translate-x-1/2 -translate-y-1/2 text-sun/20"
    >
      <g className="motion-safe:animate-[spin_180s_linear_infinite]">
        {turns.map((a) => (
          <path key={a} d="M0 0C-75 -95 -60 -200 0 -270C60 -200 75 -95 0 0Z" transform={`rotate(${a})`} />
        ))}
        {turns.map((a) => (
          <path key={a} d="M0 0C-42 -55 -34 -115 0 -155C34 -115 42 -55 0 0Z" transform={`rotate(${a + 15})`} />
        ))}
      </g>
      <circle r="285" strokeDasharray="4 10" />
    </svg>
  );
}

export default function GsrmPage() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <section className="relative overflow-hidden bg-night pb-20 pt-10 text-white">
        <Lotus />
        <div className="wrap relative">
          <Crumbs items={[{ label: "About us", href: "/about-us/" }, { label: "Global Spiritual Revolution Mission" }]} light />
          <div className="rise mx-auto max-w-4xl pt-8 text-center">
            <p className="mb-5 font-head font-semibold text-sun">A joint initiative by Samarthguru Dhara &amp; IIYM</p>
            <h1 className="mb-5 !text-white" style={{ fontSize: "clamp(2.3rem, 5.4vw, 4.2rem)" }}>
              Global Spiritual Revolution Mission <span className="text-sun">(GSRM)</span>
            </h1>
            <p className="serif mb-6 text-[1.5rem] leading-snug text-cream sm:text-[1.8rem]">
              Awakening Inner Resilience, Clarity, and Purpose for a High-Pressure World
            </p>
            <p className="mx-auto mb-9 max-w-3xl text-lg text-white/90">
              In an era defined by rapid change, relentless workplace demands, and growing emotional fatigue, true progress begins within. Jointly launched by Samarthguru Dhara and the Indian Institute of Yoga and Management (IIYM), the Global Spiritual Revolution Mission (GSRM) is a transformative initiative dedicated to cultivating emotional resilience, mental well-being, and spiritual awakening across individuals, institutions, and nations.
            </p>
            <div className="flex flex-wrap justify-center gap-3.5">
              <a href="#programs" className="btn btn-sun">
                Explore our programs <ArrowRight size={18} />
              </a>
              <InquiryButton topic="Stress Management" className="btn btn-ghost-light !whitespace-normal">
                Bring GSRM to your organization
              </InquiryButton>
            </div>
          </div>
        </div>
      </section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          <div>
            <Eyebrow>About the mission</Eyebrow>
            <h2 className="h2 mb-5">Why the world needs a spiritual revolution now</h2>
            <p className="text-[1.1rem] text-muted">
              Modern operational environments, across corporate boardrooms, government offices, classrooms, and everyday life, place unprecedented strain on the human mind. GSRM responds by uniting timeless Indian spiritual wisdom with practical methodologies for modern living.
            </p>
            <blockquote className="mt-7 border-l-4 border-gold pl-5">
              <p className="serif text-[1.7rem] leading-tight text-forest">Yogah Karmasu Kaushalam</p>
              <p className="mt-1 text-muted">“Excellence in Action”, the ethos that guides the mission</p>
            </blockquote>
          </div>
          <div className="grid content-start gap-5">
            {PARTNERS.map((p) => (
              <article key={p.name} className="rounded-lg bg-white p-7 shadow-soft">
                <p className="mb-1 text-sm font-semibold text-muted">Founding partner</p>
                <h3 className="mb-3 text-xl text-forest">{p.name}</h3>
                <p className="mb-4 text-muted">{p.text}</p>
                <p className="font-head text-sm font-bold text-forest">{p.tags}</p>
                {p.href && (
                  <a href={p.href} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-1 text-[15px] font-semibold">
                    Visit IIYM <ArrowUpRight size={16} />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="mist" id="programs" className="scroll-mt-24">
        <SectionHead
          center
          eyebrow="Our core initiatives"
          title="Four transformative programs"
          lead="Each program under GSRM is actively conducted and thoughtfully crafted to meet people where they are, guiding them from pressure and turmoil to stillness, clarity, and purposeful service."
        />
        <ProgramFilter />
      </Section>

      <Section>
        <SectionHead title="Programs at a glance" />
        <div className="overflow-hidden rounded-lg bg-white shadow-soft">
          {/* On phones each program is a block of its own instead of a table row. */}
          <table className="block w-full text-left md:table">
            <thead className="hidden bg-forest font-head text-white md:table-header-group">
              <tr>
                <th className="px-6 py-4">Program</th>
                <th className="px-6 py-4">Primary audience</th>
                <th className="px-6 py-4">Core transformation</th>
              </tr>
            </thead>
            <tbody className="block divide-y divide-line md:table-row-group">
              {GSRM_PROGRAMS.map((p) => (
                <tr key={p.id} className="block px-6 py-5 md:table-row md:p-0">
                  <th scope="row" className="block font-head font-bold text-forest md:table-cell md:px-6 md:py-5">{p.name}</th>
                  <td className="block py-1 md:table-cell md:px-6 md:py-5">{p.short.audience}</td>
                  <td className="block text-muted md:table-cell md:px-6 md:py-5">{p.short.change}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section tone="night">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="h2 mb-4 !text-white">Be part of the Global Spiritual Revolution</h2>
          <p className="mb-8 text-lg text-white/90">
            Whether you are an individual seeking inner peace, a youth striving for clarity, an organization committed to employee well-being, or an educator shaping tomorrow&apos;s leaders, GSRM welcomes you.
          </p>
          <div className="flex flex-wrap justify-center gap-3.5">
            <InquiryButton className="btn btn-sun">Register for upcoming sessions</InquiryButton>
            <InquiryButton className="btn btn-ghost-light">Contact the GSRM team</InquiryButton>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="Questions" title="Frequently asked questions" />
        <FaqList items={FAQ} />
      </Section>
    </>
  );
}
