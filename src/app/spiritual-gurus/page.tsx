import { GURUS } from "@/lib/articles";
import { pageMeta, SITE_URL, ldJson } from "@/lib/seo";
import { wp, PHOTOS } from "@/lib/site";
import { Crumbs } from "@/components/ui";
import GuruListing, { type RecentArticle } from "@/components/articles/GuruListing";

// The old page's title and description were "Spiritual Gurus - Samarthgurudhara" and
// "Spiritual Gurus Archive - Samarthgurudhara"; this keeps the phrase and says what is here.
export const metadata = pageMeta("/spiritual-gurus/", {
  title: "Spiritual Gurus: Lives & Teachings of India's Saints",
  description:
    "Insight from the lives and teachings of the saints and spiritual gurus of India, such as Dadu Dayal, Malukdas and Guru Arjun Dev Ji, whose words still guide seekers.",
  image: wp("/wp-content/uploads/2025/03/P1490066_11zon-scaled.jpg"),
});

/** Same text as the old WordPress page. */
const INTRO =
  "This page provides comprehensive information about renowned spiritual leaders, focusing on their biographies, teachings, and the significant impact they’ve had on spiritual practices around the world. This section serves as a resource to explore the profound wisdom and contributions of various gurus across different traditions";

/** Articles WordPress left out of its listing (still served at their own address). */
const NOT_LISTED = new Set(["saint-shah-hussain-the-sufi-mystic-kafi-poet-and-spiritual-guide-of-madho-lal"]);

/** The "Recent Articles" column of the old page: the four newest blog posts, which stay on WordPress. */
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

export default function GurusPage() {
  // newest first, as on WordPress
  const listed = GURUS.filter((g) => !NOT_LISTED.has(g.slug)).sort((a, b) => (a.date < b.date ? 1 : -1));
  const cards = listed.map((g) => ({ path: g.path, title: g.title, image: g.image?.url || PHOTOS.flame, alt: g.image?.alt || g.title }));
  const ld = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Spiritual Gurus",
    description: INTRO,
    url: `${SITE_URL}/spiritual-gurus/`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: listed.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: SITE_URL + g.path, name: g.title })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <section
        className="relative isolate overflow-hidden bg-night bg-cover bg-center text-white"
        style={{ backgroundImage: `url(${wp("/wp-content/uploads/2025/03/P1490066_11zon-scaled.jpg")})` }}
      >
        <div className="absolute inset-0 -z-10 bg-black/55" />
        <div className="wrap flex min-h-[320px] flex-col justify-between py-8 md:min-h-[420px]">
          <Crumbs items={[{ label: "Wisdom", href: "/wisdom/" }, { label: "Insight" }]} light />
          <h1 className="pb-6 text-center font-head uppercase tracking-wide text-white" style={{ fontSize: "clamp(2.2rem, 5vw, 3.6rem)" }}>
            Spiritual Gurus
          </h1>
        </div>
      </section>

      <section className="section !pt-10">
        <div className="wrap">
          <p className="mx-auto mb-12 max-w-5xl rounded-3xl bg-cream px-6 py-7 text-center text-[1.05rem] leading-relaxed text-ink/80 md:px-12">
            {INTRO}
          </p>
          <GuruListing items={cards} recent={RECENT} />
        </div>
      </section>
    </>
  );
}
