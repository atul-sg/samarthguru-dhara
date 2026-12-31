import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Flower2, HeartHandshake, Mail, MapPin, Navigation, Phone, User, Users, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import PhotoHero from "@/components/PhotoHero";
import { Section, SectionHead } from "@/components/ui";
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
  const images = [{ url: PHOTOS.centreCity, alt: "Seekers sitting together in silence" }];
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

const SITTINGS: [LucideIcon, string][] = [
  [Flower2, "Dhyan Yoga sittings"],
  [HeartHandshake, "Satsang with fellow seekers"],
  [Users, "Group meditation practice"],
];

const Detail = ({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) => (
  <li className="flex items-start gap-3.5">
    <Icon size={19} className="mt-1 shrink-0 text-forest" />
    {children}
  </li>
);

export default async function CityPage(props: Props) {
  const data = await load(props);
  if (!data) notFound();
  const { here, near } = data;
  const single = here.kendras.length === 1;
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
      <PhotoHero
        crumbs={[{ label: "Dhyan Kendras", href: "/centres/" }, { label: here.city }]}
        eyebrow={here.region}
        title={`Meditation centre in ${here.label}`}
        image={PHOTOS.centreCity}
        imageAlt="Seekers sitting together in silence"
        position="35% 50%"
      >
        <p>Our meditation centres hold regular Dhyan Yoga sittings, satsangs and group practice. Call before your first visit to ask for the day and time of the next sitting.</p>
      </PhotoHero>

      <div className={`wrap relative z-10 -mt-20 grid gap-6 ${single ? "" : "lg:grid-cols-2"}`}>
        {here.kendras.map((k) => (
          <article key={k.id} className={`overflow-hidden rounded-lg border-t-4 border-sun bg-white shadow-soft ${single ? "grid md:grid-cols-[1fr_38%]" : ""}`}>
            <div className="flex h-full flex-col p-7 md:p-9">
              <h2 className="mb-5 text-2xl text-forest md:text-3xl">{k.name}</h2>
              <ul className="mb-7 grid gap-4">
                {address(k) && (
                  <Detail icon={MapPin}>
                    <span className="text-muted">{[address(k), k.address?.zipcode].filter(Boolean).join(", ")}</span>
                  </Detail>
                )}
                {k.coordinator?.name && (
                  <Detail icon={User}>
                    <span className="font-semibold">{k.coordinator.name}</span>
                  </Detail>
                )}
                {phones(k).map((p) => (
                  <Detail key={p} icon={Phone}>
                    <a href={`tel:${p}`} className="font-semibold">
                      {p}
                    </a>
                  </Detail>
                ))}
                {k.email?.includes("@") && (
                  <Detail icon={Mail}>
                    <a href={`mailto:${k.email}`} className="break-all">
                      {k.email}
                    </a>
                  </Detail>
                )}
              </ul>
              <div className="mt-auto flex flex-wrap gap-3">
                {phones(k)[0] && (
                  <a href={`tel:${phones(k)[0]}`} className="btn btn-leaf btn-sm">
                    <Phone size={15} /> Call the centre
                  </a>
                )}
                <a href={mapUrl(k)} target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
                  <Navigation size={14} /> Directions
                </a>
              </div>
            </div>
            {single && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={PHOTOS.groupSitting} alt="" className="hidden h-full min-h-80 w-full object-cover object-[60%_30%] md:block" />
            )}
          </article>
        ))}
      </div>

      <Section>
        <h2 className="h2 mb-10">What happens at a Dhyan Kendra</h2>
        <ul className="grid gap-x-12 gap-y-8 md:grid-cols-3">
          {SITTINGS.map(([Icon, t]) => (
            <li key={t} className="flex items-center gap-4 border-t-2 border-sun pt-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-forest text-white">
                <Icon size={22} />
              </span>
              <h3 className="text-xl">{t}</h3>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="night">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.dhyanHall} alt="A seeker in meditation during a program" loading="lazy" className="aspect-[3/2] w-full rounded-lg object-cover object-[50%_60%]" />
          <div>
            <h2 className="h2 mb-5 !text-white">New to meditation?</h2>
            <p className="mb-8 text-lg text-white/90">Read how to begin at home, or learn it in Siddharth Dhyan Yoga: three days at an ashram, or six days online from wherever you are.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/siddharth-dhyan-yoga/" className="btn btn-sun">
                See the program <ArrowRight size={18} />
              </Link>
              <Link href="/meditation/how-to-meditate/" className="btn btn-ghost-light">
                How to meditate
              </Link>
            </div>
          </div>
        </div>
      </Section>
      {near.length > 0 && (
        <Section tone="cream">
          <SectionHead title={`More centres in ${here.region}`} />
          <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {near.map((c) => (
              <li key={c.slug}>
                <Link href={cityPath(c)} className="flex h-full items-center gap-2.5 rounded-lg bg-white px-4 py-3.5 font-head font-semibold no-underline shadow-[0_2px_10px_rgba(33,33,33,.07)] transition hover:-translate-y-0.5 hover:shadow-soft">
                  <MapPin size={17} className="shrink-0 text-gold" /> <span>{c.city}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
