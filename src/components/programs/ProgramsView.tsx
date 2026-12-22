import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { FaqList, PageHead, Section, SectionHead } from "@/components/ui";
import { ldJson } from "@/lib/seo";
import ProgramsExplorer, { type Mode } from "@/components/programs/ProgramsExplorer";
import { getUpcoming } from "@/lib/cal";
import { PHOTOS } from "@/lib/site";
import { programImage } from "@/lib/program-images";

export default async function ProgramsView({
  mode = "all",
  title = "Programs & retreats",
  eyebrow = "Learn, breathe, awaken",
  lead = "Residential retreats at our ashrams, online courses and workshops guided by Samarthguru Siddharth Aulia and his teachers.",
  listTitle,
  children,
  faq,
}: {
  mode?: Mode;
  title?: string;
  eyebrow?: string;
  lead?: string;
  /** Heading over the program list. */
  listTitle?: string;
  /** The page's own text, shown under the program list. */
  children?: ReactNode;
  faq?: [string, string][];
}) {
  const { ok, programs, today } = await getUpcoming(365);
  const faqLd = faq && {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(faqLd)} />}
      <PageHead
        crumbs={title === "Programs & retreats" ? [{ label: "Programs" }] : [{ label: "Programs", href: "/upcoming-program/" }, { label: title }]}
        eyebrow={eyebrow}
        title={title}
        lead={lead}
      />
      <Section>
        <div className="mb-14 grid gap-6 md:grid-cols-3">
          {[
            { img: PHOTOS.varHall, t: "Program families", d: "The four families of programs on the Sahaj Yoga path, and where each one leads.", cta: "Explore families", href: "/program-families/" },
            { img: programImage("Siddharth Dhyan Yoga"), t: "Siddharth Dhyan Yoga", d: "The first step: three days at an ashram or six days online, with the Buddha's eightfold path made practical.", cta: "See the program", href: "/siddharth-dhyan-yoga/" },
            { img: PHOTOS.yogaClass, t: "Siddharth Yogapeeth", d: "Yoga teacher training from RYT-200 to RYT-500, and AYUSH-linked online yoga courses.", cta: "See the courses", href: "/siddharth-yogapeeth/" },
          ].map((c) => (
            <Link key={c.t} href={c.href} className="card card-link flex-row items-stretch no-underline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.img} alt={c.t} className="w-28 shrink-0 object-cover" />
              <div className="flex flex-col gap-1 p-5">
                <h3 className="text-lg">{c.t}</h3>
                <p className="flex-1 text-sm text-muted">{c.d}</p>
                <span className="inline-flex items-center gap-1 font-head text-sm font-bold text-forest">
                  {c.cta} <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>
        {listTitle && <h2 className="h2 mb-6">{listTitle}</h2>}
        {ok ? (
          <ProgramsExplorer programs={programs} today={today} initialMode={mode} />
        ) : (
          <p className="rounded-lg bg-white p-8 text-center text-muted shadow-soft">
            The live calendar could not be reached just now. Please try again in a moment, or{" "}
            <a href="https://cal.samarthgurudhara.org" target="_blank" rel="noopener">
              open the calendar directly
            </a>
            .
          </p>
        )}
      </Section>
      {children}
      {faq && (
        <Section tone="mist">
          <SectionHead eyebrow="Questions" title="Frequently asked questions" />
          <FaqList items={faq} />
        </Section>
      )}
    </>
  );
}
