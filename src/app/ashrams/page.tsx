import type { Metadata } from "next";
import { SITE_URL, ldJson, pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { Eyebrow, PageHead, Section, SectionHead, Ticks } from "@/components/ui";
import ContactSection from "@/components/ContactSection";
import { ASHRAMS } from "@/lib/content";
import { CONTACT, PHOTOS } from "@/lib/site";
import { getKendraStats } from "@/lib/cal";

export const metadata: Metadata = pageMeta("/ashrams/");
export const revalidate = 900;

/** Each ashram as a place seekers can find in search and maps. */
const ASHRAMS_LD = ASHRAMS.map((a) => ({
  "@context": "https://schema.org",
  "@type": ["Place", "LodgingBusiness"],
  name: a.name,
  description: a.text,
  image: a.photo,
  telephone: a.tel,
  address: a.place,
  hasMap: a.map,
  url: `${SITE_URL}${a.href || "/ashrams/"}`,
  parentOrganization: { "@id": `${SITE_URL}/#organization` },
}));

export default async function AshramsPage() {
  const stats = await getKendraStats();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ASHRAMS_LD)} />
      <PageHead
        crumbs={[{ label: "Ashrams & contact" }]}
        eyebrow="Places of stillness"
        title="Ashrams & contact"
        lead="Three residential ashrams where seekers live, practise and rest. Write to us to plan your stay or ask about a program."
        image={PHOTOS.room}
        imageAlt="A guest room at the ashram"
      />
      <Section>
        <SectionHead eyebrow="Our ashrams" title="Come and stay a while" />
        <div className="grid gap-14">
          {ASHRAMS.map((a, i) => (
            <article key={a.name} className="grid items-center gap-10 md:grid-cols-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.photo} alt={a.name} loading="lazy" className={`aspect-[4/3] w-full rounded-lg object-cover shadow-soft ${i % 2 ? "md:order-2" : ""}`} />
              <div>
                <Eyebrow>{a.tag}</Eyebrow>
                <h3 className="mb-3 text-3xl text-forest">{a.name}</h3>
                {a.quote && <blockquote className="serif mb-3 border-l border-gold pl-4 text-xl">“{a.quote}”</blockquote>}
                <p className="mb-4 text-muted">{a.text}</p>
                <Ticks items={a.offers} />
                <ul className="mt-5 grid gap-1.5 text-[0.95rem]">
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
                      Ashram stay bookings: <a href={`mailto:${CONTACT.bookingEmail}`}>{CONTACT.bookingEmail}</a>
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <Mail size={17} className="mt-1 shrink-0 text-forest" />
                    <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                  </li>
                </ul>
                <div className="mt-5 flex flex-wrap gap-3">
                  {a.href && (
                    <Link href={a.href} className="btn btn-forest btn-sm">
                      About this ashram <ArrowRight size={16} />
                    </Link>
                  )}
                  <a href={a.map} target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
                    Open in maps
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <Section tone="cream">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-lg bg-white p-8 shadow-soft">
          <div>
            <Eyebrow>Near you</Eyebrow>
            <h2 className="h2 mb-2">Find a Dhyan Kendra</h2>
            <p className="text-muted">
              Meditation centres where seekers meet for Dhyan Yoga, satsang and programs. {stats.total} Dhyan Kendras in {stats.countries}{" "}
              countries.
            </p>
          </div>
          <Link href="/centres/" className="btn btn-forest">
            Search the centres <ArrowRight size={18} />
          </Link>
        </div>
      </Section>
      <ContactSection />
    </>
  );
}
