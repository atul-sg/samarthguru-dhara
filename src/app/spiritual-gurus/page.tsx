import { GURUS } from "@/lib/articles";
import { ArticleIndex, indexMeta } from "@/components/articles/ArticleIndex";

export const metadata = indexMeta(
  "/spiritual-gurus/",
  "Spiritual Gurus - Samarthgurudhara",
  "The lives and teachings of the saints and masters whose words still guide seekers."
);

export default function GurusPage() {
  const items = [...GURUS].sort((a, b) => a.title.localeCompare(b.title));
  return (
    <ArticleIndex
      crumb="Spiritual gurus"
      title="Spiritual gurus"
      lead="The lives and teachings of the saints and masters whose songs carry the same silence we practise."
      items={items}
      showDate={false}
    />
  );
}
