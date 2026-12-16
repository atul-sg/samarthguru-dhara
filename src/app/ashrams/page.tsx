import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { Eyebrow, PageHead, Section, SectionHead, Ticks } from "@/components/ui";
import EnquiryForm from "@/components/EnquiryForm";
import { WhatsappIcon } from "@/components/SocialIcons";
import { ASHRAMS } from "@/lib/content";
import { CONTACT, PHOTOS } from "@/lib/site";
import { getKendraStats } from "@/lib/cal";

export const metadata: Metadata = { title: "Ashrams & contact" };
export const revalidate = 900;

export default async function AshramsPage() {
  const stats = await getKendraStats();
  return (
    <>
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
                <a href={a.map} target="_blank" rel="noopener" className="btn btn-ghost btn-sm mt-5">
                  Open in maps
                </a>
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
          <Link href="/centres" className="btn btn-forest">
            Search the centres <ArrowRight size={18} />
          </Link>
        </div>
      </Section>
      <Section id="contact">
        <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Eyebrow>Write to us</Eyebrow>
            <h2 className="h2 mb-4">Send an enquiry</h2>
            <p className="mb-6 text-muted">Plan your stay, ask about a program or a corporate session. We answer every message.</p>
            <ul className="grid gap-3">
              <li className="flex gap-2.5">
                <MapPin size={18} className="mt-1 shrink-0 text-forest" />
                <a href={CONTACT.addressMap} target="_blank" rel="noopener">
                  {CONTACT.address}
                </a>
              </li>
              <li className="flex gap-2.5">
                <Phone size={18} className="mt-1 shrink-0 text-forest" />
                <span>
                  <a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a> / <a href={`tel:${CONTACT.tel2}`}>{CONTACT.phone2}</a>
                </span>
              </li>
              <li className="flex gap-2.5">
                <Mail size={18} className="mt-1 shrink-0 text-forest" />
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </li>
              <li className="flex gap-2.5">
                <WhatsappIcon className="mt-1 shrink-0 text-forest" />
                <a href={CONTACT.whatsapp} target="_blank" rel="noopener">
                  WhatsApp us
                </a>
              </li>
            </ul>
          </div>
          <div className="rounded-lg bg-white p-7 shadow-soft">
            <EnquiryForm />
          </div>
        </div>
      </Section>
    </>
  );
}
