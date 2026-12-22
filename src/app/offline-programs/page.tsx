import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import ProgramsView from "@/components/programs/ProgramsView";
import { Eyebrow, Section, SectionHead, Ticks } from "@/components/ui";
import { ASHRAMS } from "@/lib/content";

export const metadata: Metadata = pageMeta("/offline-programs/");
export const revalidate = 900;

const FAQ: [string, string][] = [
  [
    "What is an offline program at Samarthguru Dhara?",
    "An in-person retreat at one of our ashrams: meditation, satsang, discourses and guided practice with Samarthguru Siddharth Aulia and experienced Acharyas, in a setting made for going inward.",
  ],
  ["Who can attend?", "Anyone with an open heart and a seeker's spirit, from newcomers to meditation to experienced practitioners."],
  ["Do I need prior experience?", "No. Programs support beginners as well as advanced meditators, and Siddharth Dhyan Yoga is the first step for everyone."],
  [
    "What should I bring?",
    "Comfortable clothes for meditation, a notebook and pen, your personal essentials (toiletries, medicines) and an open, willing heart.",
  ],
  ["Are rooms and meals provided?", "Yes. The ashram provides clean, comfortable rooms and wholesome vegetarian meals for the whole program."],
  ["How long do the programs last?", "Most levels are 3 days; some retreats are a weekend, others longer intensives. Each program lists its dates."],
  ["Can I come with my family?", "Some programs welcome families; others ask for focused individual participation. Check the program or ask us."],
  [
    "Is there support after the program?",
    "Yes: online satsang, the next levels of the path and a community of seekers continue the practice at home.",
  ],
  ["How safe are the ashrams?", "The ashrams follow good hygiene, have medical help at hand and staff available round the clock."],
  ["How do I book?", "Press Book on a program at Murthal to choose your room and pay online. For programs at other places, write to booking@oshodhara.org.in or call +91 96714 00196."],
];

export default function Page() {
  return (
    <ProgramsView
      mode="Residential"
      eyebrow="Retreats at the ashrams"
      title="Meditation retreats at our ashrams"
      lead="Residential retreats at Samarthguru Dham, Murthal, Anand Dham, Madhopur, Sahajanand Dham, Karma and centres across India: three days away from your routine, with sessions, satsang, sattvic food and silence."
      listTitle="Upcoming retreats"
      faq={FAQ}
    >
      <Section tone="cream">
        <div className="grid items-start gap-12 md:grid-cols-2">
          <div>
            <Eyebrow>Step into the ashram, step into yourself</Eyebrow>
            <h2 className="h2 mb-5">Why a retreat at a Samarthguru Dhara ashram</h2>
            <div className="grid gap-4 text-[1.05rem] text-muted">
              <p>
                Seekers gather at our ashrams to explore meditation, awareness and inner peace under the guidance of Samarthguru Siddharth Aulia
                and experienced Acharyas. Each retreat supports well-being and all-round growth, so you return to life with clarity, joy and
                freedom.
              </p>
              <p>
                The ashrams sit in lush greenery, with the right balance of comfort and spiritual energy. Away from daily noise, peace and
                self-discovery come more easily.
              </p>
            </div>
          </div>
          <div className="rounded-lg bg-white p-7 shadow-soft">
            <h2 className="mb-4 text-2xl">What a retreat includes</h2>
            <Ticks
              items={[
                "Guided meditation, satsang and discourses",
                "Sessions with Samarthguru or senior Acharyas",
                "Clean rooms, from dormitories to private",
                "Wholesome vegetarian meals",
                "Time for silence and nature",
                "Beginners start with Siddharth Dhyan Yoga, level 1 of the path",
              ]}
            />
          </div>
        </div>
      </Section>
      <Section>
        <SectionHead eyebrow="Where" title="Our ashrams" />
        <div className="grid gap-6 md:grid-cols-3">
          {ASHRAMS.map((a) => (
            <Link key={a.name} href={a.href || "/ashrams/"} className="card card-link no-underline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.photo} alt={a.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div className="flex flex-1 flex-col gap-2 p-5">
                <h3 className="text-lg">{a.name}</h3>
                <p className="flex-1 text-[0.95rem] text-muted">{a.tag}</p>
                <span className="inline-flex items-center gap-1 font-head text-sm font-bold text-forest">
                  About this ashram <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Section>
    </ProgramsView>
  );
}
