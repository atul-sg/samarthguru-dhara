import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import ProgramsView from "@/components/programs/ProgramsView";
import { Section, SectionHead } from "@/components/ui";

export const metadata: Metadata = pageMeta("/upcoming-program/");
export const revalidate = 900;

const WAYS = [
  {
    t: "Residential retreats",
    d: "Three to seven days at Murthal, Madhopur or Karma, with stay, sattvic meals and sessions morning and evening.",
    href: "/offline-programs/",
    cta: "See retreats",
  },
  {
    t: "Online programs",
    d: "Live Zoom sessions guided by an acharya, so you can begin or continue the path from home, anywhere in the world.",
    href: "/online-meditation-programs/",
    cta: "See online programs",
  },
  {
    t: "The Sahaj Yoga path",
    d: "Twenty-eight levels from Siddharth Dhyan Yoga onwards. Each program you join is a step on one path.",
    href: "/samarthguru-sahaj-yoga/",
    cta: "See the 28 levels",
  },
];

export default function Page() {
  return (
    <ProgramsView listTitle="All upcoming programs">
      <Section tone="cream">
        <SectionHead
          eyebrow="Choose how to join"
          title="Retreats at the ashrams, or online from home"
          lead="Every program is taught by Samarthguru Siddharth Aulia or an acharya trained by him. Pick the way that fits your life."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {WAYS.map((w) => (
            <div key={w.t} className="flex flex-col rounded-lg bg-white p-7 shadow-soft">
              <h3 className="mb-2 text-xl">{w.t}</h3>
              <p className="mb-5 flex-1 text-muted">{w.d}</p>
              <Link href={w.href} className="btn btn-ghost btn-sm w-fit">
                {w.cta}
              </Link>
            </div>
          ))}
        </div>
      </Section>
    </ProgramsView>
  );
}
