import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Article } from "@/lib/articles";
import { BLOG, INSIGHT, readMinutes, related, sectionOf } from "@/lib/articles";
import { SITE_URL, ldJson, snippet } from "@/lib/seo";
import { ARTICLE_DESCRIPTIONS, GURU_TITLES, FESTIVAL_TITLES } from "@/lib/guru-seo";
import { CtaStrip, Crumbs, Section, SectionHead } from "@/components/ui";
import { ArticleGrid, fmtArticleDate } from "./ArticleCard";

/** Title, description, canonical and social tags of an imported article, as Rank Math had them. */
export function articleMeta(a: Article | undefined): Metadata {
  if (!a) return {};
  // Rank Math's title, without the "- Samarthgurudhara" suffix it added; the brand goes back on
  // only when the whole title still fits in Google's ~60 characters.
  const base =
    (a.kind === "festival" ? FESTIVAL_TITLES : GURU_TITLES)[a.slug] ||
    (a.seoTitle || a.title)
      .replace(/\s*[-|–]\s*Samarthgurudhara\s*$/i, "")
      .replace(/\s*[-–]\s*(Global|India|IN|US)\s*$/, "")
      .replace(/\u00a0/g, " ")
      .trim();
  const title = base.length <= 40 ? `${base} | Samarthguru Dhara` : base;
  const description = articleDescription(a);
  const images = a.image ? [{ url: a.image.url, alt: a.image.alt || a.title }] : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: a.path },
    openGraph: {
      title,
      description,
      url: a.path,
      siteName: "Samarthguru Dhara",
      type: "article",
      locale: "en_IN",
      publishedTime: a.date,
      modifiedTime: a.modified,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images: images?.map((i) => i.url) },
  };
}

/**
 * Rank Math's description, unless it is too short for a useful search snippet; then one written
 * for the article, or failing that its opening text.
 */
const articleDescription = (a: Article) =>
  ARTICLE_DESCRIPTIONS[a.slug] || snippet((a.description || "").length >= 110 ? a.description : a.excerpt || a.description);

/** The page has one h1, the article's title; headings marked h1 inside the WordPress body become h2. */
const demoteH1 = (html: string) => html.replace(/<(\/?)h1(?=[\s>])/gi, "<$1h2");

/**
 * An article page. Blog posts pass their own `related` list and `moreTitle` (they are not in the
 * imported Insight set); Insight articles find theirs.
 */
export function ArticleView({
  a,
  related: relatedList,
  moreTitle,
}: {
  a: Article | undefined | null;
  related?: Article[];
  moreTitle?: string;
}) {
  if (!a) notFound();
  const section = sectionOf(a);
  // spiritual gurus: Wisdom › Insight › article; festivals: Wisdom › Festival significance › article;
  // blog posts: Wisdom › Blog › article
  const parent = a.kind === "post" ? BLOG : a.kind === "festival" ? { label: section.label, href: section.href } : INSIGHT;
  const crumbs: { label: string; href?: string }[] = [{ label: "Wisdom", href: "/wisdom/" }, parent, { label: a.title }];
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: articleDescription(a),
    image: a.image ? [new URL(a.image.url, SITE_URL).href] : undefined,
    datePublished: a.date,
    dateModified: a.modified,
    mainEntityOfPage: SITE_URL + a.path,
    author: { "@type": "Organization", name: "Samarthguru Dhara", url: SITE_URL },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
  const more = relatedList ?? related(a);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <article>
        <header className="border-b border-gold bg-cream pb-12 pt-10">
          <div className="wrap max-w-[860px]">
            <Crumbs items={crumbs} />
            <h1 className="mb-4 text-forest" style={{ fontSize: "clamp(1.9rem, 3.8vw, 2.9rem)" }}>
              {a.title}
            </h1>
            <p className="text-sm font-semibold text-muted">
              {a.kind === "post" && <>{fmtArticleDate(a.date)} · </>}
              {readMinutes(a)} min read
            </p>
          </div>
        </header>
        <div className="wrap max-w-[860px] py-12">
          {a.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={a.image.url}
              alt={a.image.alt || a.title}
              width={a.image.width}
              height={a.image.height}
              className="mb-10 w-full rounded-lg object-cover shadow-soft"
            />
          )}
          <div className="article-body" dangerouslySetInnerHTML={{ __html: demoteH1(a.html) }} />
        </div>
      </article>
      {more.length > 0 && (
        <Section tone="cream">
          <SectionHead eyebrow={a.kind === "post" ? BLOG.label : INSIGHT.label} title={moreTitle ?? section.more} />
          <ArticleGrid items={more} showDate={a.kind === "post"} />
          <CtaStrip ask="Ask a question on WhatsApp" />
        </Section>
      )}
    </>
  );
}
