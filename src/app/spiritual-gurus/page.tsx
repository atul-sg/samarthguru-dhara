import { GURUS, GURU_TERMS } from "@/lib/articles";
import { ArticleIndex } from "@/components/articles/ArticleIndex";
import { pageMeta } from "@/lib/seo";

// The old page's title and description were "Spiritual Gurus - Samarthgurudhara" and
// "Spiritual Gurus Archive - Samarthgurudhara"; this keeps the phrase and says what is here.
export const metadata = pageMeta("/spiritual-gurus/", {
  title: "Spiritual Gurus: Lives & Teachings of India's Saints",
  description:
    "Insight from the lives and teachings of the saints and spiritual gurus of India, such as Dadu Dayal, Malukdas and Guru Arjun Dev Ji, whose words still guide seekers.",
});

export default function GurusPage() {
  const items = [...GURUS].sort((a, b) => a.title.localeCompare(b.title));
  return (
    <ArticleIndex
      crumb="Insight"
      title="Spiritual gurus"
      lead="The lives and teachings of the saints and masters whose songs carry the same silence we practise."
      items={items}
      showDate={false}
      categories={GURU_TERMS}
    />
  );
}
