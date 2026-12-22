import Link from "next/link";
import { CtaStrip, Eyebrow, FaqList, PageHead, Section, SectionHead } from "@/components/ui";
import Tabs from "@/components/Tabs";
import { PROGRAM_FAMILIES } from "@/lib/program-families";
import { getProgramCatalogue, getUpcoming } from "@/lib/cal";
import ProgramDates from "@/components/ProgramDates";
import { listedProgram, sameProgram } from "@/lib/program-guide";
import { slugify } from "@/lib/format";
import ReadMore from "@/components/ReadMore";
import { PHOTOS, waLink } from "@/lib/site";
import { CATEGORY_COPY } from "@/lib/category-copy";
import { ldJson } from "@/lib/seo";

export default async function FamiliesView({ initial, crumb = "Program families" }: { initial?: string; crumb?: string }) {
  // A category page (health & healing, …) leads with its own text and programs; /program-families/ shows the tabs alone.
  const copy = initial ? CATEGORY_COPY[initial] : undefined;
  const [catalogue, upcoming] = await Promise.all([getProgramCatalogue(), copy?.programs.some((x) => x.dates) ? getUpcoming() : null]);
  const programs =
    copy?.programs.map((x) => ({
      ...listedProgram(x.name, catalogue, x),
      dates: x.dates && upcoming ? upcoming.programs.filter((p) => p.start_date >= upcoming.today && sameProgram(p.title, x.name)) : undefined,
    })) ?? [];
  const faqLd = copy?.faq && {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(faqLd)} />}
      <PageHead
        crumbs={[{ label: "Programs", href: "/upcoming-program/" }, ...(crumb === "Program families" ? [] : [{ label: "Program families", href: "/program-families/" }]), { label: crumb }]}
        eyebrow="Hath Yoga and Karma Yoga programs, four families"
        title={crumb}
        lead={
          copy
            ? copy.intro[0]
            : "Beside the 28 levels of Sahaj Yoga stand the wisdom programs — for the body, for the way you live, for your family and for those who want to teach. Pick the family that fits what you need now, and ask us for its next dates."
        }
      />
      {copy && (
        <Section>
          {copy.intro.slice(1).map((t) => (
            <p key={t} className="lead mb-10 max-w-3xl">
              {t}
            </p>
          ))}
          <h2 className="h2 mb-4">{copy.programsTitle}</h2>
          {programs.some((x) => x.before) && (
            <p className="mb-8 max-w-3xl text-muted">
              Where a program is essential before a level of the path, seekers above the age of 65 are exempt.
            </p>
          )}
          <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
            {programs.map((x) => (
              <div key={x.name} id={slugify(x.name)} className={`scroll-mt-28 border-l-4 border-gold pl-5 ${x.dates ? "grid gap-x-10 gap-y-5 md:col-span-2 md:grid-cols-2" : ""}`}>
                <div>
                  <h3 className="text-xl">
                    {x.name}
                    {x.en && <span className="serif ml-2 text-lg font-normal text-forest">{x.en}</span>}
                  </h3>
                  {x.days && <p className="text-sm font-semibold text-forest">{x.days}</p>}
                  <div className="rich mt-2 text-muted [&>p:last-child]:mb-0" dangerouslySetInnerHTML={{ __html: x.html }} />
                  {x.before && (
                    <p className="mt-2 text-sm text-muted">
                      Essential before: <b className="text-forest">{x.before}</b>
                    </p>
                  )}
                </div>
                {x.dates && <ProgramDates name={x.name} dates={x.dates} />}
              </div>
            ))}
          </div>
        </Section>
      )}
      <Section tone={copy ? "cream" : "plain"}>
        {copy && <SectionHead eyebrow="Four families" title="All wisdom programs" />}
        <Tabs
          param="family"
          initial={initial}
          tabs={PROGRAM_FAMILIES.map((f) => ({
            key: f.key,
            label: f.label,
            content: (
              <>
                <p className="lead mb-8">{f.intro}</p>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {f.items.map((it) => ({ ...listedProgram(it.name, catalogue, { ...it, days: it.meta }), href: it.href, cta: it.cta })).map((it) => (
                    <div key={it.name} className="flex flex-col rounded-lg bg-white p-6 shadow-soft">
                      <h3 className="mb-1 text-xl">{it.name}</h3>
                      <span className="mb-3 text-sm font-semibold text-forest">{it.days || it.en}</span>
                      <div className="mb-5 flex-1">
                        <ReadMore html={it.html} />
                      </div>
                      {it.href ? (
                        <Link href={it.href} className="btn btn-ghost btn-sm w-fit">
                          {it.cta || "Learn more"}
                        </Link>
                      ) : (
                        <a
                          href={waLink(`Namaste, please share the next dates for ${it.name}.`)}
                          target="_blank"
                          rel="noopener"
                          className="btn btn-ghost btn-sm w-fit"
                        >
                          Ask for dates
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </>
            ),
          }))}
        />
        <CtaStrip ask="Not sure which one? Ask us" />
      </Section>
      {copy?.faq && (
        <Section tone="mist">
          <SectionHead eyebrow="Questions" title="Frequently asked questions" />
          <FaqList items={copy.faq} />
        </Section>
      )}
      <Section tone={copy ? "plain" : "cream"} id="corporate">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <Eyebrow>For organisations</Eyebrow>
            <h2 className="h2 mb-4">Corporate wellness</h2>
            <p className="mb-6 text-[1.05rem] text-muted">
              Meditation, stress management and effective-living workshops for companies and institutions are run by the Indian Institute
              of Yoga &amp; Meditation. Programs are held at your premises or at our ashrams.
            </p>
            <div className="mb-7 grid gap-5">
              {["Mental Health Management", "Stress Management"].map((name) => listedProgram(name, catalogue)).map((g) => (
                <div key={g.name} className="border-l-4 border-gold pl-5">
                  <h3 className="text-lg">{g.name}</h3>
                  <p className="text-sm font-semibold text-forest">{g.days}</p>
                  <div className="rich mt-1 text-muted [&>p:last-child]:mb-0" dangerouslySetInnerHTML={{ __html: g.html }} />
                </div>
              ))}
            </div>
            <a href="https://iiym.org/" target="_blank" rel="noopener" className="btn btn-forest">
              Visit IIYM
            </a>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.wellness} alt="A wellness session" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover shadow-soft" />
        </div>
      </Section>
    </>
  );
}
