import { notFound } from "next/navigation";
import { FESTIVALS } from "@/lib/articles";
import { pageMeta } from "@/lib/seo";
import { wp } from "@/lib/site";
import { InsightArchive } from "@/components/articles/InsightArchive";

const HERO = wp("/wp-content/uploads/2025/04/pexels-banu-film-ads-2611460-27060269_11zon-scaled.jpg");

// The old page's title and description were "Festival Significance - Samarthgurudhara" and
// "Festival Significance Archive - Samarthgurudhara"; this keeps the phrase and says what is here.
export const metadata = pageMeta("/festival-significance/", {
  title: "Festival Significance: Meaning of Hindu Festivals",
  description:
    "The spiritual meaning behind India's festivals, from Navratri and Holi to Guru Purnima and Maha Shivaratri: their stories, rituals, vrat kathas and dates.",
  image: HERO,
});

/** Same text as the old WordPress page. */
const INTRO =
  "The page offers insights into the customs, rituals, and cultural relevance of each festival, guiding individuals to enrich their spiritual journeys";

export default function FestivalsPage() {
  if (FESTIVALS.length === 0) notFound();
  // WordPress listed the articles tagged with a region ("Global"); an untagged one (Pongal) is
  // still served at its own address but was not in the list.
  const listed = FESTIVALS.filter((f) => f.tags.length > 0);
  return (
    <InsightArchive
      path="/festival-significance/"
      title="Festival Significance"
      intro={INTRO}
      hero={HERO}
      crumbs={[{ label: "Wisdom", href: "/wisdom/" }, { label: "Insight", href: "/spiritual-gurus/" }, { label: "Festival significance" }]}
      items={listed.length ? listed : FESTIVALS}
      noun="festival"
    />
  );
}
