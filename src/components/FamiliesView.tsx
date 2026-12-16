import { CtaStrip, Eyebrow, PageHead, Section } from "@/components/ui";
import Tabs from "@/components/Tabs";
import { PROGRAM_FAMILIES } from "@/lib/content";
import { PHOTOS, waLink } from "@/lib/site";

export default function FamiliesView({ initial, crumb = "Program families" }: { initial?: string; crumb?: string }) {
  return (
    <>
      <PageHead
        crumbs={[{ label: "Programs", href: "/upcoming-program/" }, ...(crumb === "Program families" ? [] : [{ label: "Program families", href: "/program-families/" }]), { label: crumb }]}
        eyebrow="34 wisdom programs, four families"
        title={crumb}
        lead="Beside the 28 levels of Sahaj Yoga stand the wisdom programs — for the body, for the way you live, for your family and for those who want to teach. Pick the family that fits what you need now, and ask us for its next dates."
      />
      <Section>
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
                  {f.items.map((it) => (
                    <div key={it.name} className="flex flex-col rounded-lg bg-white p-6 shadow-soft">
                      <h3 className="mb-1 text-xl">{it.name}</h3>
                      <span className="mb-3 text-sm font-semibold text-forest">{it.meta}</span>
                      <p className="mb-5 flex-1 text-muted">{it.text}</p>
                      <a
                        href={waLink(`Namaste, please share the next dates for ${it.name}.`)}
                        target="_blank"
                        rel="noopener"
                        className="btn btn-ghost btn-sm w-fit"
                      >
                        Ask for dates
                      </a>
                    </div>
                  ))}
                </div>
              </>
            ),
          }))}
        />
        <CtaStrip ask="Not sure which one? Ask us" />
      </Section>
      <Section tone="cream" id="corporate">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <Eyebrow>For organisations</Eyebrow>
            <h2 className="h2 mb-4">Corporate wellness</h2>
            <p className="mb-6 text-[1.05rem] text-muted">
              Meditation, stress management and effective-living workshops for companies and institutions are run by the Indian Institute
              of Yoga &amp; Meditation. Programs are held at your premises or at our ashrams.
            </p>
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
