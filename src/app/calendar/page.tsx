import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageHead, Section } from "@/components/ui";
import CalendarView from "@/components/programs/CalendarView";
import { getUpcoming } from "@/lib/cal";

export const metadata: Metadata = pageMeta("/calendar/");
export const revalidate = 900;

export default async function CalendarPage() {
  const { ok, programs, today } = await getUpcoming(400);
  return (
    <>
      <PageHead
        crumbs={[{ label: "Program calendar" }]}
        eyebrow="Month by month"
        title="Program calendar"
        lead="Every residential retreat and online program on its dates. Pick a date to see what is running, and open a program right here for its schedule, venue and contribution."
      />
      <Section>
        {ok ? (
          <CalendarView programs={programs} today={today} />
        ) : (
          <p className="rounded-lg bg-white p-8 text-center text-muted shadow-soft">The live calendar could not be reached just now. Please try again shortly.</p>
        )}
      </Section>
    </>
  );
}
