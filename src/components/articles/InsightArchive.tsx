/**
 * An Insight archive page laid out like the old WordPress ones (/spiritual-gurus/,
 * /festival-significance/): a photo banner with the title in capitals, the original intro in a
 * cream box, then the searchable cards (newest first) beside a "Recent Articles" column.
 */
import type { Article } from "@/lib/articles";
import { SITE_URL, ldJson } from "@/lib/seo";
import { wp, PHOTOS } from "@/lib/site";
import { Crumbs } from "@/components/ui";
import GuruListing, { type RecentArticle } from "./GuruListing";

/** The "Recent Articles" column of the old pages: the four newest blog posts, which stay on WordPress. */
const RECENT: RecentArticle[] = [
  {
    href: wp("/transcendental-meditation/"),
    title: "Transcendental Meditation: Meaning, Benefits, Technique & Spiritual Significance",
    image: wp("/wp-content/uploads/2026/12/transcendental-meditation-80x80.png"),
  },
  {
    href: wp("/family-management-the-art-of-building-happy-healthy-and-harmonious-relationships/"),
    title: "Family Management: The Art of Building Happy, Healthy and Harmonious Relationships",
    image: wp("/wp-content/uploads/2026/11/Family-Management-80x80.png"),
  },
  {
    href: wp("/bhakti-yoga-meaning-benefits-practices/"),
    title: "Bhakti Yoga: Meaning, Benefits, Practices & How to Start",
    image: wp("/wp-content/uploads/2026/10/bhakti-yoga-80x80.png"),
  },
  {
    href: wp("/sumiran-vs-japa-difference/"),
    title: "Sumiran vs Japa: What’s the Difference?",
    image: wp("/wp-content/uploads/2026/10/Sumiran-vs-Japa-80x80.png"),
  },
];

export function InsightArchive({
  path,
  title,
  intro,
  hero,
  crumbs,
  items,
  noun,
}: {
  path: string;
  title: string;
  intro: string;
  hero: string;
  crumbs: { label: string; href?: string }[];
  items: Article[];
  noun: string;
}) {
  // newest first, as on WordPress
  const listed = [...items].sort((a, b) => (a.date < b.date ? 1 : -1));
  const cards = listed.map((g) => ({ path: g.path, title: g.title, image: g.image?.url || PHOTOS.flame, alt: g.image?.alt || g.title }));
  const ld = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description: intro,
    url: SITE_URL + path,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: listed.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: SITE_URL + g.path, name: g.title })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <section className="relative isolate overflow-hidden bg-night bg-cover bg-center text-white" style={{ backgroundImage: `url(${hero})` }}>
        <div className="absolute inset-0 -z-10 bg-black/55" />
        <div className="wrap flex min-h-[320px] flex-col justify-between py-8 md:min-h-[420px]">
          <Crumbs items={crumbs} light />
          <h1 className="pb-6 text-center font-head uppercase tracking-wide text-white" style={{ fontSize: "clamp(2.2rem, 5vw, 3.6rem)" }}>
            {title}
          </h1>
        </div>
      </section>

      <section className="section !pt-10">
        <div className="wrap">
          <p className="mx-auto mb-12 max-w-5xl rounded-3xl bg-cream px-6 py-7 text-center text-[1.05rem] leading-relaxed text-ink/80 md:px-12">
            {intro}
          </p>
          <GuruListing items={cards} recent={RECENT} noun={noun} />
        </div>
      </section>
    </>
  );
}
