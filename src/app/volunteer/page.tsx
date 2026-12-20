import type { Metadata } from "next";
import { ldJson, pageMeta } from "@/lib/seo";
import { Eyebrow, FaqList, PageHead, Section, SectionHead, Ticks } from "@/components/ui";
import ContactSection from "@/components/ContactSection";
import { PHOTOS } from "@/lib/site";

export const metadata: Metadata = pageMeta("/volunteer/");

const WHY: [string, string][] = [
  ["Serve a greater purpose", "Help spread spiritual wisdom, organise events and support initiatives that bring positive change to people's lives."],
  ["Grow spiritually", "Seva, selfless service, is a powerful tool for inner transformation: mindfulness, personal growth and a deep sense of fulfilment."],
  ["Join a supportive community", "Work alongside like-minded seekers towards a shared vision of awakening and self-realisation."],
  ["Develop new skills", "Learn to organise programs, manage events and use your creative talents for a higher purpose."],
];

const AREAS: [string, string[]][] = [
  [
    "Program & event support",
    [
      "Help organise meditation retreats, satsangs and workshops.",
      "Help with event setup, registrations and coordination.",
      "Support participants during programs.",
    ],
  ],
  [
    "Community outreach & awareness",
    [
      "Share Samarthguru Dhara's teachings on spiritual science.",
      "Reach more seekers through social media and digital platforms.",
      "Create content for blogs, newsletters and publications.",
    ],
  ],
  [
    "At the ashrams",
    [
      "Support the Dhams in Murthal, Madhopur and Karma.",
      "Help with daily activities, hospitality and guiding visitors.",
      "Take part in community service and meditation sessions.",
    ],
  ],
  [
    "Education & knowledge sharing",
    [
      "Conduct sessions on spiritual wisdom and its practical use.",
      "Organise study groups and knowledge-based discussions.",
      "Help develop structured courses for seekers.",
    ],
  ],
];

const FAQ: [string, string][] = [
  ["Do I need prior experience to volunteer?", "No. As long as you are willing to serve and learn, we will guide you based on your strengths and interests."],
  [
    "How much time do I need to give?",
    "As much as you choose. There are short-term, event-based and long-term opportunities; even a few hours a week makes a difference.",
  ],
  [
    "Is there an age limit?",
    "Volunteers should be at least 18 years old. Younger people can help with their parents' consent and under supervision. There is no upper age limit.",
  ],
  [
    "Can I volunteer remotely?",
    "Yes. Content creation, social media, graphic design, writing and digital outreach can all be done from home, even if you live far from an ashram.",
  ],
  [
    "Do I need to be spiritually inclined?",
    "Not necessarily. Our work is rooted in spiritual wisdom, but volunteering is open to anyone who values selfless service.",
  ],
  [
    "What training will I get?",
    "Guidance suited to the role you choose: online orientation, mentorship and hands-on training during events and programs.",
  ],
  ["Can I choose where I help?", "Yes. Tell us your interests in the form and we will match you with suitable work for your skills and availability."],
  [
    "Does volunteering cost anything?",
    "No, volunteering is free. If you volunteer at a residential program or retreat, you may need to cover your own travel and stay unless told otherwise.",
  ],
  [
    "Will I get a certificate?",
    "On request, we give a certificate of appreciation to volunteers who have contributed a significant amount of time and effort.",
  ],
  [
    "Can a group or organisation volunteer together?",
    "Yes. Groups, corporate teams and organisations are welcome to volunteer together for social and spiritual initiatives.",
  ],
  [
    "Can I take a break?",
    "Of course. Let the team know, and come back whenever you are ready.",
  ],
];

export default function VolunteerPage() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <PageHead
        crumbs={[{ label: "About us", href: "/about-us/" }, { label: "Volunteer" }]}
        eyebrow="Seva"
        title="Volunteer with Samarthguru Dhara"
        lead="Be part of a transformative spiritual movement. Students, working professionals, homemakers and retirees all find a way to serve, at an ashram or from home."
        image={PHOTOS.sangha}
        imageAlt="Seekers and volunteers together at the Dham"
      />
      <Section>
        <SectionHead eyebrow="Why volunteer" title="Service that changes the one who serves" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map(([t, d]) => (
            <div key={t} className="rounded-lg bg-white p-6 shadow-soft">
              <h3 className="mb-2 text-lg">{t}</h3>
              <p className="text-muted">{d}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section tone="cream">
        <SectionHead eyebrow="Where you can help" title="Areas where you can contribute" />
        <div className="grid gap-6 md:grid-cols-2">
          {AREAS.map(([t, items]) => (
            <div key={t} className="rounded-lg bg-white p-7 shadow-soft">
              <h3 className="mb-4 text-xl">{t}</h3>
              <Ticks items={items} />
            </div>
          ))}
        </div>
      </Section>
      <Section>
        <div className="grid items-start gap-12 md:grid-cols-2">
          <div>
            <Eyebrow>Who can volunteer</Eyebrow>
            <h2 className="h2 mb-5">Anyone with a sincere heart to serve</h2>
            <p className="mb-5 text-muted">You can volunteer if you:</p>
            <Ticks
              items={[
                "Care about spiritual growth and selfless service.",
                "Have skills in organising, communication or digital content.",
                "Want to make a meaningful difference in a spiritual community.",
                "Can give time regularly, or now and then, for seva.",
              ]}
            />
          </div>
          <div>
            <Eyebrow>How it works</Eyebrow>
            <h2 className="h2 mb-5">Three steps to begin</h2>
            <ol className="grid gap-4">
              {[
                ["Tell us about yourself", "Send the form below with your interests, skills and when you are available."],
                ["Talk with our team", "We get in touch to understand how you can best contribute and guide you through the rest."],
                ["Begin your seva", "Start taking part, and feel the joy of service growing alongside your practice."],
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
        </div>
      </Section>
      <Section tone="mist">
        <SectionHead eyebrow="Questions" title="Volunteering FAQ" />
        <FaqList items={FAQ} />
      </Section>
      <ContactSection
        subject="Volunteering"
        eyebrow="Sign up"
        title="Offer your seva"
        lead="Tell us where you would like to help and how much time you can give. Once you sign up, we keep you posted on programs and volunteer needs by email and WhatsApp."
      />
    </>
  );
}
