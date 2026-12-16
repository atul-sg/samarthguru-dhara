import { FESTIVALS } from "@/lib/articles";
import { ArticleIndex, indexMeta } from "@/components/articles/ArticleIndex";

export const metadata = indexMeta(
  "/festival-significance/",
  "Festival Significance - Samarthgurudhara",
  "What each festival of the year points to in a seeker's life, beyond ritual and date."
);

export default function FestivalsPage() {
  return (
    <ArticleIndex
      crumb="Festival significance"
      title="Festival significance"
      lead="What each festival of the year actually points to in a seeker's life, beyond ritual and date."
      items={FESTIVALS}
      showDate={false}
    />
  );
}
