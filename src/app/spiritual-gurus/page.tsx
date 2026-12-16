import { GURUS } from "@/lib/articles";
import { pageMeta } from "@/lib/seo";
import { wp } from "@/lib/site";
import { InsightArchive } from "@/components/articles/InsightArchive";

const HERO = wp("/wp-content/uploads/2025/03/P1490066_11zon-scaled.jpg");

// The old page's title and description were "Spiritual Gurus - Samarthgurudhara" and
// "Spiritual Gurus Archive - Samarthgurudhara"; this keeps the phrase and says what is here.
export const metadata = pageMeta("/spiritual-gurus/", {
  title: "Spiritual Gurus: Lives & Teachings of India's Saints",
  description:
    "Insight from the lives and teachings of the saints and spiritual gurus of India, such as Dadu Dayal, Malukdas and Guru Arjun Dev Ji, whose words still guide seekers.",
  image: HERO,
});

/** Same text as the old WordPress page. */
const INTRO =
  "This page provides comprehensive information about renowned spiritual leaders, focusing on their biographies, teachings, and the significant impact they’ve had on spiritual practices around the world. This section serves as a resource to explore the profound wisdom and contributions of various gurus across different traditions";

/** Articles WordPress left out of its listing (still served at their own address). */
const NOT_LISTED = new Set(["saint-shah-hussain-the-sufi-mystic-kafi-poet-and-spiritual-guide-of-madho-lal"]);

export default function GurusPage() {
  return (
    <InsightArchive
      path="/spiritual-gurus/"
      title="Spiritual Gurus"
      intro={INTRO}
      hero={HERO}
      crumbs={[{ label: "Wisdom", href: "/wisdom/" }, { label: "Insight" }]}
      items={GURUS.filter((g) => !NOT_LISTED.has(g.slug))}
      noun="spiritual guru"
    />
  );
}
