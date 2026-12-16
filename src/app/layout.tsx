import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Manrope } from "next/font/google";
import "./globals.css";
import Announcement from "@/components/Announcement";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomBar from "@/components/BottomBar";
import HashRedirect from "@/components/HashRedirect";
import { LOGO, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";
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
  title: { default: SITE_TITLE, template: "%s | Samarthguru Dhara" },
  description: SITE_DESCRIPTION,
  icons: { icon: LOGO },
  openGraph: { title: SITE_TITLE, description: SITE_DESCRIPTION, type: "website" },
};

export const revalidate = 900;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const stats = await getKendraStats();
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable} ${cormorant.variable}`}>
      <body>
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
