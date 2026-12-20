import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { Eyebrow, PageHead, Section, SectionHead } from "@/components/ui";
import { WhatsappIcon } from "@/components/SocialIcons";
import { CONTACT, PHOTOS, waLink } from "@/lib/site";

export const metadata: Metadata = pageMeta("/synergic-homeopathy/");

/** The case-taking form patients fill in (kept on Google Drive, as on the old site). */
const CASE_FORM = "https://drive.google.com/drive/folders/1ai2vLStKFcUjVAFrm3yBBkpffbNpQyXL";

export default function SynergicHomeopathyPage() {
  return (
    <>
      <PageHead
        crumbs={[{ label: "Health & healing", href: "/health-healing/" }, { label: "Synergic Homeopathy" }]}
        eyebrow="SHRI Clinic, Samarthguru Dham"
        title="Synergic Homeopathy"
        lead="Are persistent health problems affecting your quality of life? Synergic Homeopathy is a treatment developed by Samarthguru and offered only by the homeopathic doctors of the SHRI Clinic at Samarthguru Dham, Murthal, Haryana."
        image={PHOTOS.healthGarden}
        imageAlt="The garden pavilion at Samarthguru Dham"
      />
      <Section>
        <SectionHead eyebrow="Why Synergic Homeopathy" title="Care that fits you" />
        <div className="grid gap-6 md:grid-cols-3">
          {[
            ["Personalised care", "Each treatment is tailored to your needs, for the most effective path to wellness."],
            ["Expert guidance", "Skilled, experienced homeopathic doctors at the SHRI Clinic look after your case."],
            ["Delivered to your door", "Medicines are sent by courier anywhere in India, so you can be treated from home."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-lg bg-white p-7 shadow-soft">
              <h3 className="mb-2 text-xl">{t}</h3>
              <p className="text-muted">{d}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section tone="cream">
        <div className="grid items-start gap-12 md:grid-cols-2">
          <div>
            <Eyebrow>How to start</Eyebrow>
            <h2 className="h2 mb-5">Begin your treatment</h2>
            <ol className="grid gap-4">
              {[
                ["Download the case form", "Fill in every detail accurately: the medicines are sent to the address you give."],
                ["Include the essentials", "Your name, mobile number, city and state are required."],
                ["Send it on WhatsApp", `Send the filled form to our reception team on WhatsApp at ${CONTACT.phone} or +91 96714 00193.`],
                ["Share the payment receipt", "After sending the form, send your payment receipt to confirm the treatment."],
              ].map(([t, d], i) => (
                <li key={t} className="grid grid-cols-[44px_1fr] gap-4">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-forest font-head font-extrabold text-white">{i + 1}</span>
                  <div>
                    <h3 className="text-lg">{t}</h3>
                    <p className="text-muted">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-lg bg-white p-7 shadow-soft">
            <h2 className="mb-3 text-2xl">Ready to start?</h2>
            <p className="mb-6 text-muted">Download the case-taking form, fill it in and send it to us. The SHRI Clinic team will take it from there.</p>
            <div className="flex flex-wrap gap-3">
              <a href={CASE_FORM} target="_blank" rel="noopener" className="btn btn-leaf">
                <Download size={18} /> Case-taking form
              </a>
              <a href={waLink("Namaste, I would like to start Synergic Homeopathy treatment.")} target="_blank" rel="noopener" className="btn btn-ghost">
                <WhatsappIcon /> WhatsApp the clinic
              </a>
            </div>
            <p className="mt-6 text-sm text-muted">
              Staying at the Dham? Ask for an appointment at the SHRI Clinic during your{" "}
              <Link href="/forest-wellness-resort-near-delhi/">retreat at Murthal</Link>.
            </p>
          </div>
        </div>
      </Section>
      <Section>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <p className="lead">More on healing body and mind at Samarthguru Dhara.</p>
          <Link href="/health-healing/" className="btn btn-forest">
            Health & healing programs <ArrowRight size={18} />
          </Link>
        </div>
      </Section>
    </>
  );
}
