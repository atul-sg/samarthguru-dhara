import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import AshramLanding from "@/components/AshramLanding";
import { ASHRAMS } from "@/lib/content";

const PATH = "/forest-wellness-resort-near-delhi/";
export const metadata: Metadata = pageMeta(PATH);
export const revalidate = 900;

export default function ForestResortPage() {
  return (
    <AshramLanding
      path={PATH}
      ashram={ASHRAMS[0]}
      venueWords={["murthal"]}
      crumb="Forest wellness resort near Delhi"
      eyebrow="Samarthguru Dham, Murthal"
      title="A forest wellness resort near Delhi"
      lead="Lush greenery in Murthal, 50 km from Delhi and 5 km from Sonipat Railway Station: not just a wellness resort but a sanctuary for the soul, where the calm of a forest meets the energy of a spiritual centre."
      intro={[
        "Samarthguru Dham is one of the few health and wellness resorts near Delhi that brings age-old Indian wisdom into a modern lifestyle, making room for physical, emotional and spiritual healing.",
        "Unlike commercial spas and hotels, it is rooted in authenticity. Natural healing, ancient teachings and a quiet forest setting offer something beyond a short break: awakening.",
        "It is about an hour's drive from Delhi and Gurgaon, close enough for a weekend and far from the noise of the city. Reconnect with yourself in the silence of trees, the rhythm of breath and the presence of awakened wisdom.",
      ]}
      why={{
        title: "Why stay at our forest resort",
        items: [
          "A naturally peaceful setting under trees and open skies",
          "Ashram-style rooms, 1 to 5 sharing, with modern comforts",
          "Guided yoga, meditation and detox practices",
          "Wisdom sessions with Samarthguru and senior Acharyas",
          "Organic vegetarian meals for holistic nourishment",
        ],
      }}
      featuresTitle="Facilities & programs"
      features={[
        ["Meditation halls", "Spacious halls surrounded by greenery for group meditation and satsang."],
        ["Peaceful rooms", "Simple, clean rooms with the essentials, from single to five-bed sharing."],
        ["Yoga and breathwork", "Scheduled yoga, pranayama and breathwork sessions through the day."],
        ["Silence and nature", "Time for silence, nature walks and personal reflection."],
        ["A community of seekers", "Like-minded seekers and trained guides around you for the whole stay."],
        ["Healing", "Personal healing and energy-cleansing sessions, and Synergic Homeopathy at the SHRI Clinic on campus."],
      ]}
      extra={[
        {
          title: "Retreats tailored for you",
          lead: "Whether you are a busy professional looking for a short escape or a seeker on a long-term path, there is a program that fits:",
          items: [
            "Weekend and extended retreats",
            "Themed programs: silence, mindfulness, inner joy",
            "Personal healing and energy-cleansing sessions",
            "Special retreats aligned with the lunar calendar",
            "Custom retreats for corporate teams, families and groups",
          ],
        },
        {
          title: "Perfect for",
          items: ["Wellness travellers", "Spiritual seekers", "Nature lovers", "Yoga and meditation students", "Families looking for a healthy getaway"],
          close: "Beginners are welcome: every program guides you from where you are.",
        },
      ]}
      faq={[
        [
          "What makes Samarthguru Dham a forest wellness resort near Delhi?",
          "It combines meditation, yoga and holistic living in a quiet forest setting at Murthal, guided by Samarthguru and experienced Acharyas, so you rest the body and also renew the mind and spirit.",
        ],
        [
          "How far is it from Delhi and Gurgaon?",
          "Samarthguru Dham, Murthal is on NH-1, 50 km from Delhi: about an hour's drive from Delhi and Gurgaon, which makes it ideal for weekend retreats.",
        ],
        [
          "What programs are offered?",
          "Guided meditation, silent retreats, energy-balancing practices, mindfulness programs, yoga and pranayama, and the residential levels of the Sahaj Yoga path.",
        ],
        [
          "Can beginners join?",
          "Yes. Programs are built for every level, and Siddharth Dhyan Yoga is designed as the first step for people new to meditation.",
        ],
        [
          "How is this different from other wellness centres near Delhi?",
          "It is not a spa or a hotel. The focus is holistic healing through silence, awareness and natural living, guided by a living Master.",
        ],
        [
          "Do you organise corporate or private retreats?",
          "Yes. We run custom retreats for corporate teams, families and private groups from Delhi NCR, focused on stress management, mindfulness and rejuvenation.",
        ],
        [
          "How do I book a stay?",
          "Register for a program online or contact the team by phone, WhatsApp or email. A small token payment confirms your seat for an upcoming retreat.",
        ],
      ]}
    />
  );
}
