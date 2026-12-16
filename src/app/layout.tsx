import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Manrope } from "next/font/google";
import "./globals.css";
import Announcement from "@/components/Announcement";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomBar from "@/components/BottomBar";
import HashRedirect from "@/components/HashRedirect";
import { CONTACT, LOGO, PHOTOS, SITE_DESCRIPTION, SITE_TITLE, SOCIALS } from "@/lib/site";
import { DEFAULT_IMAGE, SITE_URL, ldJson } from "@/lib/seo";
import { getKendraStats } from "@/lib/cal";

const manrope = Manrope({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-manrope" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-inter" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["italic"],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s | Samarthguru Dhara" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  description: SITE_DESCRIPTION,
  icons: { icon: LOGO },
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
    url: `${SITE_URL}/samarthguru-siddharth-aulia/`,
    image: PHOTOS.sage,
    jobTitle: "Enlightened Master",
    worksFor: { "@id": `${SITE_URL}/#organization` },
  },
];

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const stats = await getKendraStats();
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable} ${cormorant.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={ldJson([ORG_LD, ...SITE_LD])} />
        <HashRedirect />
        <Announcement />
        <Header />
        <main id="main">{children}</main>
        <Footer kendras={stats.total} />
        <BottomBar />
      </body>
    </html>
  );
}
