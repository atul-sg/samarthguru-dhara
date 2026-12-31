import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, MapPin, Navigation, Phone, User } from "lucide-react";
import { CtaStrip, PageHead, Section, SectionHead, Ticks } from "@/components/ui";
import { languageAlternates } from "@/i18n/config";
import { getKendras, type Kendra } from "@/lib/cal";
import { cityPath, kendraCities } from "@/lib/kendra-cities";
import { mapUrl } from "@/lib/map-url";
import { SITE_URL, ldJson } from "@/lib/seo";
import { PHOTOS } from "@/lib/site";

export const revalidate = 900;
/** Pages are made when first asked for, then kept. */
export const generateStaticParams = () => [];

type Props = { params: Promise<{ city: string }> };

async function load({ params }: Props) {
  const { city: slug } = await params;
  const { ok, kendras } = await getKendras();
  // Not a 404: search engines would drop the page because the CRM was down for a moment.
  if (!ok) throw new Error("The list of Dhyan Kendras could not be read.");
  const cities = kendraCities(kendras);
  const here = cities.find((c) => c.slug === slug);
  return here && { here, near: cities.filter((c) => c.region === here.region && c !== here) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const data = await load(props);
  if (!data) return { title: "Dhyan Kendra", robots: { index: false } };
  const { city, label, region } = data.here;
  const title = `Meditation Centre in ${label} | Samarthguru Dhara`;
  const description = `Dhyan Kendra of Samarthguru Dhara in ${city}, ${region}: address, phone and directions for Dhyan Yoga sittings, satsang and group meditation near you.`;
  const url = cityPath(data.here);
  const images = [{ url: PHOTOS.groupSitting, alt: "Seekers sitting together in silence" }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, ...languageAlternates(url) },
    openGraph: { title, description, url, type: "website", siteName: "Samarthguru Dhara", locale: "en_IN", images },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}

const address = (k: Kendra) =>
  [k.address?.line1, k.address?.line2, k.address?.line3]
    .map((s) => (s || "").trim())
    .filter((s, i, a) => s && s.toUpperCase() !== "ONLINE" && a.indexOf(s) === i)
    .join(", ");
const phones = (k: Kendra) => [...new Set([...(k.phones || []), k.coordinator?.phone || ""].flatMap((p) => p.split("/")).map((p) => p.trim()).filter(Boolean))];

export default async function CityPage(props: Props) {
  const data = await load(props);
  if (!data) notFound();
  const { here, near } = data;
  const ld = here.kendras.map((k) => ({
    "@context": "https://schema.org",
    "@type": "Place",
    name: k.name,
    url: SITE_URL + cityPath(here),
    ...(phones(k)[0] ? { telephone: phones(k)[0] } : {}),
    address: {
      "@type": "PostalAddress",
      ...(address(k) ? { streetAddress: address(k) } : {}),
      addressLocality: here.city,
      ...(here.region !== here.country ? { addressRegion: here.region } : {}),
      ...(k.address?.zipcode ? { postalCode: k.address.zipcode } : {}),
      addressCountry: here.country,
    },
    hasMap: mapUrl(k),
  }));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <PageHead
        crumbs={[{ label: "Dhyan Kendras", href: "/centres/" }, { label: here.city }]}
        eyebrow={here.region}
        title={`Meditation centre in ${here.label}`}
        lead="Our meditation centres hold regular Dhyan Yoga sittings, satsangs and group practice. Call before your first visit to ask for the day and time of the next sitting."
        image={PHOTOS.groupSitting}
        imageAlt="Seekers sitting together in silence"
      />
      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          {here.kendras.map((k) => (
            <article key={k.id} className="flex flex-col gap-3 rounded-lg bg-white p-7 shadow-soft">
              <h2 className="text-2xl">{k.name}</h2>
              {address(k) && (
                <p className="flex gap-2 text-muted">
                  <MapPin size={17} className="mt-1 shrink-0 text-forest" /> <span>{[address(k), k.address?.zipcode].filter(Boolean).join(", ")}</span>
                </p>
              )}
              {k.coordinator?.name && (
                <p className="flex gap-2">
                  <User size={17} className="mt-1 shrink-0 text-forest" /> <span>{k.coordinator.name}</span>
                </p>
              )}
              {phones(k).map((p) => (
                <a key={p} href={`tel:${p}`} className="flex gap-2">
                  <Phone size={17} className="mt-1 shrink-0 text-forest" /> {p}
                </a>
              ))}
              {k.email?.includes("@") && (
                <a href={`mailto:${k.email}`} className="flex gap-2 break-all">
                  <Mail size={17} className="mt-1 shrink-0 text-forest" /> {k.email}
                </a>
              )}
              <a href={mapUrl(k)} target="_blank" rel="noopener" className="btn btn-ghost btn-sm mt-2 self-start">
                <Navigation size={14} /> Directions
              </a>
            </article>
          ))}
        </div>
      </Section>
      <Section tone="mist">
        <div className="grid items-start gap-12 md:grid-cols-2">
          <div>
            <h2 className="h2 mb-5">What happens at a Dhyan Kendra</h2>
            <Ticks items={["Dhyan Yoga sittings", "Satsang with fellow seekers", "Group meditation practice"]} />
          </div>
          <div>
            <h2 className="h2 mb-5">New to meditation?</h2>
            <p className="mb-4 text-muted">Read how to begin at home, or learn it in Siddharth Dhyan Yoga: three days at an ashram, or six days online from wherever you are.</p>
            <Link href="/meditation/how-to-meditate/">How to meditate</Link>
            <CtaStrip registerHref="/siddharth-dhyan-yoga/" registerLabel="See the program" />
          </div>
        </div>
      </Section>
      {near.length > 0 && (
        <Section>
          <SectionHead title={`More centres in ${here.region}`} />
          <ul className="flex flex-wrap gap-3">
            {near.map((c) => (
              <li key={c.slug}>
                <Link href={cityPath(c)} className="btn btn-ghost btn-sm">
                  {c.city}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
