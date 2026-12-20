import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import ProgramsView from "@/components/programs/ProgramsView";
import { Eyebrow, Section, Ticks } from "@/components/ui";

export const metadata: Metadata = pageMeta("/online-meditation-programs/");
export const revalidate = 900;

const FAQ: [string, string][] = [
  [
    "What is the online meditation program of Samarthguru Dhara?",
    "A guided journey to inner peace, clarity and spiritual growth from your own home. It joins meditation techniques, mindfulness and spiritual wisdom, for beginners and advanced seekers alike.",
  ],
  ["Who conducts the online programs?", "Every program is guided by Samarthguru Siddharth Aulia himself or by experienced Acharyas of Samarthguru Dhara."],
  [
    "How do the online programs work?",
    "Once you register you join live sessions over Zoom, usually two a day, morning and evening, from anywhere in the world.",
  ],
  [
    "In which languages are they held?",
    "In English, Hindi and, for some programs, regional languages. Choose your language when you book, or ask us if you are unsure.",
  ],
  ["Can I talk to the Acharya during sessions?", "Yes. Most sessions are interactive, so you can ask questions and get guidance directly from the Acharya."],
  [
    "Do I need prior experience?",
    "Not at all. Beginner programs guide new seekers step by step, while experienced practitioners deepen their practice in the advanced levels.",
  ],
  ["How long are the programs?", "From 3 days to a few weeks, depending on the program. Each program's page gives its dates and timings."],
  [
    "How much does a program cost?",
    "The contribution depends on the program and its length and is shown when you register. We keep programs affordable so that everyone can benefit.",
  ],
  [
    "Can I cancel or reschedule?",
    "Usually yes, depending on the program's policy; check the booking page or ask us. Some contributions are non-refundable.",
  ],
  [
    "How do I choose the right program?",
    "Think about what you want now (stress relief, health, spiritual awakening), read the program descriptions, or ask us for a recommendation. Most seekers start with Siddharth Dhyan Yoga.",
  ],
];

export default function Page() {
  return (
    <ProgramsView
      mode="Online"
      eyebrow="Learn from home"
      title="Online meditation programs"
      lead="Live online programs over Zoom, guided by acharyas of Samarthguru Dhara: two sessions a day, from wherever you are."
      listTitle="Upcoming online programs"
      faq={FAQ}
    >
      <Section tone="cream">
        <div className="grid items-start gap-12 md:grid-cols-2">
          <div>
            <Eyebrow>Samarthguru Dhara online</Eyebrow>
            <h2 className="h2 mb-5">Ancient wisdom in your everyday life</h2>
            <div className="grid gap-4 text-[1.05rem] text-muted">
              <p>
                The online programs of Samarthguru Dhara bring meditation and wisdom into your home. Guided by Samarthguru and expert Acharyas,
                they support you whether you are looking for peace of mind, healing or personal growth.
              </p>
              <p>Learn, practise and discover a more balanced and fulfilling life, without leaving your work or family.</p>
            </div>
            <Link href="/siddharth-dhyan-yoga/" className="btn btn-forest mt-7">
              Start with Siddharth Dhyan Yoga <ArrowRight size={18} />
            </Link>
          </div>
          <div className="rounded-lg bg-white p-7 shadow-soft">
            <h2 className="mb-4 text-2xl">How online programs work</h2>
            <Ticks
              items={[
                "Live sessions over Zoom, usually morning and evening",
                "Interactive: ask the Acharya your questions directly",
                "In English, Hindi and some regional languages",
                "From 3 days to a few weeks, depending on the program",
                "Join from anywhere in the world",
                "The same levels as the ashram retreats, in 6 days instead of 3",
              ]}
            />
          </div>
        </div>
      </Section>
    </ProgramsView>
  );
}
