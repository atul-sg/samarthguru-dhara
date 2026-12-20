import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { Eyebrow, FaqList, PageHead, Section, SectionHead, Ticks } from "@/components/ui";
import ProgramCard from "@/components/ProgramCard";
import { SITE_URL, ldJson } from "@/lib/seo";
import { CONTACT } from "@/lib/site";
import type { Ashram } from "@/lib/content";
import { getUpcoming } from "@/lib/cal";

export type AshramLandingProps = {
  path: string;
  ashram: Ashram;
  /** Words that pick this ashram's programs out of the schedule by venue, e.g. ["murthal"]. */
  venueWords: string[];
  crumb: string;
  eyebrow: string;
  title: string;
  lead: string;
  intro: string[];
  why: { title: string; lead?: string; items: string[] };
  features: [string, string][];
  featuresTitle: string;
  extra?: { title: string; lead?: string; items: string[]; close?: string }[];
  faq?: [string, string][];
};

/** A page for one ashram, kept at the address its old page had, with its programs and how to reach it. */
export default async function AshramLanding(p: AshramLandingProps) {
  const { programs, today } = await getUpcoming(180);
  const here = programs
    .filter((x) => x.mode !== "Online" && p.venueWords.some((w) => `${x.venue} ${x.venue_address}`.toLowerCase().includes(w)))
    .slice(0, 3);
  const a = p.ashram;
  const ld: object[] = [
    {
      "@context": "https://schema.org",
      "@type": ["Place", "LodgingBusiness"],
      name: a.name,
      description: p.intro[0],
      image: a.photo,
      telephone: a.tel,
      address: a.place,
      hasMap: a.map,
      url: SITE_URL + p.path,
      parentOrganization: { "@id": `${SITE_URL}/#organization` },
    },
  ];
  if (p.faq?.length)
    ld.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: p.faq.map(([q, ans]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: ans } })),
    });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <PageHead
        crumbs={[{ label: "Ashrams", href: "/ashrams/" }, { label: p.crumb }]}
        eyebrow={p.eyebrow}
        title={p.title}
        lead={p.lead}
        image={a.photo}
        imageAlt={a.name}
      />
      <Section>
        <div className="grid items-start gap-12 md:grid-cols-[1.2fr_1fr]">
          <div className="grid gap-4 text-[1.05rem] text-muted">
            {p.intro.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <div className="rounded-lg bg-white p-7 shadow-soft">
            <h2 className="mb-4 text-2xl">{p.why.title}</h2>
            {p.why.lead && <p className="mb-4 text-muted">{p.why.lead}</p>}
            <Ticks items={p.why.items} />
          </div>
        </div>
      </Section>
      <Section tone="cream">
        <SectionHead eyebrow="At the Dham" title={p.featuresTitle} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {p.features.map(([t, d]) => (
            <div key={t} className="rounded-lg bg-white p-6 shadow-soft">
              <h3 className="mb-2 text-lg">{t}</h3>
              <p className="text-muted">{d}</p>
            </div>
          ))}
        </div>
      </Section>
      {p.extra?.length ? (
        <Section>
          <div className="grid gap-6 md:grid-cols-2">
            {p.extra.map((x) => (
              <div key={x.title} className="rounded-lg bg-white p-7 shadow-soft">
                <h2 className="mb-3 text-2xl">{x.title}</h2>
                {x.lead && <p className="mb-4 text-muted">{x.lead}</p>}
                <Ticks items={x.items} />
                {x.close && <p className="mt-4 text-muted">{x.close}</p>}
              </div>
            ))}
          </div>
        </Section>
      ) : null}
      {here.length > 0 && (
        <Section tone="mist">
          <SectionHead
            eyebrow="Coming up here"
            title={`Next programs at ${a.name.split(",")[0]}`}
            action={
              <Link href="/offline-programs/" className="btn btn-ghost">
                All retreats <ArrowRight size={18} />
              </Link>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {here.map((x) => (
              <ProgramCard key={x.slug} p={x} today={today} />
            ))}
          </div>
        </Section>
      )}
      {p.faq?.length ? (
        <Section>
          <SectionHead eyebrow="Questions" title="Frequently asked questions" />
          <FaqList items={p.faq} />
        </Section>
      ) : null}
      <Section tone="cream">
        <div className="grid items-center gap-8 rounded-lg bg-white p-8 shadow-soft md:grid-cols-[1fr_auto]">
          <div>
            <Eyebrow>Plan your visit</Eyebrow>
            <h2 className="h2 mb-4">{a.name}</h2>
            <ul className="grid gap-1.5 text-[0.98rem]">
              <li className="flex gap-2">
                <MapPin size={17} className="mt-1 shrink-0 text-forest" /> {a.place}
              </li>
              <li className="flex gap-2">
                <Phone size={17} className="mt-1 shrink-0 text-forest" />
                <a href={`tel:${a.tel}`}>{a.phone}</a>
              </li>
              <li className="flex gap-2">
                <Mail size={17} className="mt-1 shrink-0 text-forest" />
                <span>
                  Stay bookings: <a href={`mailto:${CONTACT.bookingEmail}`}>{CONTACT.bookingEmail}</a>
                </span>
              </li>
            </ul>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={a.map} target="_blank" rel="noopener" className="btn btn-ghost">
              Open in maps
            </a>
            <Link href="/contact/" className="btn btn-leaf">
              Plan your stay <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
