import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import AshramLanding from "@/components/AshramLanding";
import { ASHRAMS } from "@/lib/content";

const PATH = "/samarthguru-anand-dham-madhopur/";
export const metadata: Metadata = pageMeta(PATH);
export const revalidate = 900;

export default function MadhopurPage() {
  return (
    <AshramLanding
      path={PATH}
      ashram={ASHRAMS[2]}
      venueWords={["madhopur", "pathankot"]}
      crumb="Anand Dham, Madhopur"
      eyebrow="A tranquil retreat amidst the Himalayas"
      title="Samarthguru Anand Dham, Madhopur"
      lead="A serene sanctuary in the village of Madhopur near Pathankot, Punjab, on the banks of the River Ravi, with the snow-capped Himalaya on the horizon."
      intro={[
        "Just 18 km from Pathankot and Chakki Bank Railway Station, Anand Dham joins natural beauty, deep silence and sacred energy, a powerful place for meditation and yogic discipline.",
        "Far from the noise of modern life, its pollution-free, noise-free surroundings support introspection and self-discovery, whether you are new to meditation or an advanced seeker on the path of wisdom.",
        "The silence here is not empty. It is alive with presence, and it guides you inward.",
      ]}
      why={{
        title: "Why choose Anand Dham",
        items: [
          "Himalayan serenity and riverside purity",
          "Direct guidance from experienced Acharyas and from Samarthguru himself",
          "Open spaces under clear Himalayan skies",
          "A nurturing place for physical, mental and spiritual detox",
          "Easy to reach from Pathankot by road or rail",
        ],
      }}
      featuresTitle="Programs & offerings"
      features={[
        ["Meditation camps", "Regular one-day meditation retreats to reconnect with stillness and inner peace."],
        ["Yoga courses, levels 1–9", "Structured courses led by senior Acharyas, rooted in ancient yogic wisdom and modern understanding."],
        ["Advanced yoga & wisdom", "A progressive path from foundational practice to advanced yogic mastery."],
        ["Sessions with Samarthguru", "Rare chances to receive initiation and teaching directly from the Master."],
        ["Gyan, Bhakti, Hath and Karma Yoga", "Integrated paths of awakening, with the wisdom (Pragya) programs alongside."],
        ["Siddharth Yogapeeth", "Yoga teacher training (RYT-200, RYT-300 and RYT-500) held residentially at Anand Dham."],
      ]}
      extra={[
        {
          title: "Accommodation",
          items: ["Double-bed premium rooms", "4-bed sharing rooms", "5-bed sharing rooms", "Dormitories"],
          close: "Every room is clean and comfortable. Tell us your preference when you book.",
        },
      ]}
    />
  );
}
