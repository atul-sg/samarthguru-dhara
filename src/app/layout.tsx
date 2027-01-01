import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Manrope, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import Announcement from "@/components/Announcement";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomBar from "@/components/BottomBar";
import Assistant from "@/components/Assistant";
import HashRedirect from "@/components/HashRedirect";
import Analytics from "@/components/Analytics";
import { CONTACT, LOGO, PHOTOS, SITE_DESCRIPTION, SITE_TITLE, SOCIALS } from "@/lib/site";
import { DEFAULT_IMAGE, NOINDEX, SITE_URL, ldJson } from "@/lib/seo";
import { ASHRAMS } from "@/lib/content";
import { getAnnouncement, getKendraStats } from "@/lib/cal";
import { THEME_SCRIPT } from "@/lib/theme";
import LangRoot from "@/i18n/LangRoot";
import LiveTexts from "@/i18n/LiveTexts";
import { liveTextsIn } from "@/i18n/live";

const manrope = Manrope({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-manrope" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-inter" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["italic"],
  variable: "--font-cormorant",
});

// Only downloaded when a page has Hindi text.
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-devanagari", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s | Samarthguru Dhara" },
  applicationName: "Samarthguru Dhara",
  authors: [{ name: "Samarthguru Dhara", url: SITE_URL }],
  publisher: "Samarthguru Dhara",
  formatDetection: { telephone: false, email: false, address: false },
  robots: NOINDEX
    ? { index: false, follow: false }
    : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  description: SITE_DESCRIPTION,
  icons: { icon: LOGO },
  ...(process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION } } : {}),
  openGraph: { title: SITE_TITLE, description: SITE_DESCRIPTION, type: "website", siteName: "Samarthguru Dhara", locale: "en_IN", images: [DEFAULT_IMAGE] },
  twitter: { card: "summary_large_image" },
};

export const revalidate = 900;

const ORG_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Samarthguru Dhara",
  description: SITE_DESCRIPTION,
  founder: { "@id": `${SITE_URL}/samarthguru-siddharth-aulia/#person` },
  alternateName: ["Samarthgurudhara", "Oshodhara"],
  url: SITE_URL,
  logo: LOGO,
  email: CONTACT.email,
  telephone: CONTACT.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: "N.H.1, 50th Milestone, GT Road",
    addressLocality: "Murthal, Sonipat",
    addressRegion: "Haryana",
    postalCode: "131027",
    addressCountry: "IN",
  },
  contactPoint: [
    { "@type": "ContactPoint", contactType: "customer support", telephone: CONTACT.phone, email: CONTACT.email, availableLanguage: ["en", "hi"] },
    { "@type": "ContactPoint", contactType: "reservations", telephone: CONTACT.phone, email: CONTACT.bookingEmail, availableLanguage: ["en", "hi"] },
  ],
  areaServed: "Worldwide",
  knowsLanguage: ["en", "hi"],
  knowsAbout: ["Meditation", "Dhyan Yoga", "Sahaj Yoga", "Gyan Yoga", "Bhakti Yoga", "Samadhi", "Sumiran", "Kundalini", "Meditation retreats", "Yoga teacher training"],
  location: ASHRAMS.map((a) => ({ "@type": "Place", name: a.name, address: a.place, telephone: a.tel, ...(a.map ? { hasMap: a.map } : {}), ...(a.href ? { url: SITE_URL + a.href } : {}) })),
  sameAs: SOCIALS.filter((s) => s.name !== "WhatsApp").map((s) => s.href),
};

const SITE_LD = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Samarthguru Dhara",
    alternateName: "Samarthgurudhara",
    url: SITE_URL + "/",
    inLanguage: "en-IN",
    publisher: { "@id": `${SITE_URL}/#organization` },
  },
  {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/samarthguru-siddharth-aulia/#person`,
    name: "Samarthguru Siddharth Aulia",
    alternateName: ["Samarthguru Siddharth", "Siddharth Aulia", "Swami Anand Siddharth", "Virendra Kumar Singh"],
    birthDate: "1942-09-23",
    birthPlace: { "@type": "Place", name: "Karma, Bihar, India" },
    nationality: { "@type": "Country", name: "India" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Indian School of Mines (IIT-ISM), Dhanbad" },
    knowsAbout: ["Meditation", "Samadhi", "Sumiran", "Kundalini", "Gyan Yoga", "Bhakti Yoga", "Karma", "Life after death"],
    description:
      "A living Enlightened Master, spiritual scientist and Sufi mystic, founder of Samarthguru Dhara (formerly Oshodhara) and guide of the 28-level Sahaj Yoga path.",
    sameAs: ["https://twitter.com/SiddharthAulia", "https://youtube.com/c/SamarthguruSiddharthAulia"],
    url: `${SITE_URL}/samarthguru-siddharth-aulia/`,
    image: PHOTOS.sage,
    jobTitle: "Enlightened Master",
    worksFor: { "@id": `${SITE_URL}/#organization` },
  },
];

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [stats, next] = await Promise.all([getKendraStats(), getAnnouncement().catch(() => null)]);
  return (
    // The theme script sets data-theme before React starts.
    <html lang="en" suppressHydrationWarning className={`${manrope.variable} ${inter.variable} ${cormorant.variable} ${devanagari.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={ldJson([ORG_LD, ...SITE_LD])} />
        <HashRedirect />
        <LangRoot>
          <LiveTexts texts={liveTextsIn(next) ?? {}}>
            <Announcement next={next} />
          </LiveTexts>
          <Header />
          <main id="main">{children}</main>
          <Footer kendras={stats.total} countries={stats.countries} />
          <BottomBar />
          <Assistant />
        </LangRoot>
        <Analytics />
      </body>
    </html>
  );
}
