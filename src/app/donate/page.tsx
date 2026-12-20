import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { Band, Eyebrow, PageHead, Section, SectionHead } from "@/components/ui";
import ContactSection from "@/components/ContactSection";
import { PHOTOS } from "@/lib/site";

export const metadata: Metadata = pageMeta("/donate/");

/** The UPI address behind the QR code in public/donate/upi-qr.jpg (Paytm merchant account). */
const UPI_LINK = "upi://pay?pa=paytmqr2810050501011gzzc2ueoykm@paytm&pn=Samarthguru%20Dhara&cu=INR&tn=Donation";

export default function DonatePage() {
  return (
    <>
      <PageHead
        crumbs={[{ label: "About us", href: "/about-us/" }, { label: "Donate" }]}
        eyebrow="Support the mission"
        title="Donate to Samarthguru Dhara"
        lead="Your contribution keeps online and residential programs, seva and spiritual publications reaching seekers. From digital satsangs to retreats at the Dhams, your support helps us reach thousands of people across the world."
        image={PHOTOS.candle}
        imageAlt="A lamp lit at the Dham"
      />
      <Section>
        <SectionHead eyebrow="Why donate" title="What your gift supports" />
        <div className="grid gap-6 md:grid-cols-3">
          {[
            ["Programs", "Retreats, yoga camps, in-person discourses, seva projects and community events."],
            ["Community seva", "Service to underprivileged communities: education, healthcare, food and rural development."],
            ["Spiritual knowledge", "Books, publications and digital content that bring Samarthguru's teaching to seekers everywhere."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-lg bg-white p-7 shadow-soft">
              <h3 className="mb-2 text-xl">{t}</h3>
              <p className="text-muted">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-muted">
          See where seva goes in practice on our{" "}
          <Link href="/social-initiatives/" className="font-semibold">
            social initiatives
          </Link>{" "}
          page.
        </p>
      </Section>
      <Section tone="cream">
        <div className="grid items-start gap-12 md:grid-cols-2">
          <div>
            <Eyebrow>How to give</Eyebrow>
            <h2 className="h2 mb-5">Ways to donate</h2>
            <p className="mb-5 text-muted">
              Scan the UPI code, or write to us with the form below, call or WhatsApp, and we will send you the details for the way you
              prefer to give. Donations are eligible for tax benefits as per applicable laws.
            </p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {[
                "Online transfer / net banking",
                "UPI (Google Pay, PhonePe and others)",
                "Debit or credit card",
                "International donations",
              ].map((m) => (
                <li key={m} className="rounded-lg bg-white px-5 py-4 font-head font-bold shadow-soft">
                  {m}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-6">
            <div className="grid items-center gap-6 rounded-lg bg-white p-7 shadow-soft sm:grid-cols-[180px_1fr]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/donate/upi-qr.jpg"
                alt="UPI QR code for donations to Samarthguru Dhara"
                width={180}
                height={322}
                className="w-[180px] rounded-md"
              />
              <div>
                <Eyebrow>Give by UPI</Eyebrow>
                <h3 className="mb-2 text-xl">Scan to donate</h3>
                <p className="mb-4 text-muted">
                  Scan the code with Paytm, Google Pay, PhonePe, BHIM or any UPI app. On your phone, tap the button to open your UPI app.
                </p>
                <a href={UPI_LINK} className="btn btn-leaf btn-sm">
                  Pay with a UPI app
                </a>
              </div>
            </div>
            <div className="rounded-lg bg-white p-7 shadow-soft">
              <Eyebrow>Every drop counts</Eyebrow>
              <p className="text-[1.05rem] text-muted">
                Your generosity keeps alive the timeless mission of spreading meditation, love and service. By giving, you support both its
                digital reach and its work on the ground.
              </p>
              <Link href="/volunteer/" className="btn btn-ghost mt-6">
                Give your time as well <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </Section>
      <ContactSection
        subject="Donation"
        eyebrow="Donate now"
        title="Tell us how you would like to give"
        lead="We reply with the bank, UPI or card details, and help with international donations and tax receipts."
      />
      <Band image={PHOTOS.murthal}>
        <Eyebrow light>Come and see</Eyebrow>
        <h2 className="h2 mb-4">Visit the Dham</h2>
        <p className="mb-7 text-lg text-white/85">See the work your support makes possible: stay for a retreat at one of our ashrams.</p>
        <Link href="/ashrams/" className="btn btn-sun">
          Our ashrams <ArrowRight size={18} />
        </Link>
      </Band>
    </>
  );
}
