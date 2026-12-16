import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Article } from "@/lib/articles";
import { KIND_LABEL, readMinutes, related } from "@/lib/articles";
import { SITE_URL } from "@/lib/seo";
import { CtaStrip, Crumbs, Section, SectionHead } from "@/components/ui";
import { ArticleGrid, fmtArticleDate } from "./ArticleCard";

/** Title, description, canonical and social tags of an imported article, as Rank Math had them. */
export function articleMeta(a: Article | undefined): Metadata {
  if (!a) return {};
  const title = a.seoTitle || `${a.title} - Samarthgurudhara`;
  const images = a.image ? [{ url: a.image.url, alt: a.image.alt || a.title }] : undefined;
  return {
    title: { absolute: title },
    description: a.description,
    alternates: { canonical: a.path },
    openGraph: {
      title,
      description: a.description,
      url: a.path,
      siteName: "Samarthguru Dhara",
      type: "article",
      locale: "en_IN",
      publishedTime: a.date,
      modifiedTime: a.modified,
      images,
    },
    twitter: { card: "summary_large_image", title, description: a.description, images: images?.map((i) => i.url) },
  };
}

export function ArticleView({ a }: { a: Article | undefined }) {
  if (!a) notFound();
  const section = KIND_LABEL[a.kind];
  const cat = a.categories[0];
  const crumbs = [
    { label: "Wisdom", href: "/wisdom/" },
    cat && a.kind === "post" ? { label: cat.name, href: `/category/${cat.slug}/` } : section,
    { label: a.title },
  ];
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    image: a.image ? [new URL(a.image.url, SITE_URL).href] : undefined,
    datePublished: a.date,
    dateModified: a.modified,
    mainEntityOfPage: SITE_URL + a.path,
    author: { "@type": "Organization", name: "Samarthguru Dhara", url: SITE_URL },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
  const more = related(a);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article>
        <header className="border-b border-gold bg-cream pb-12 pt-10">
          <div className="wrap max-w-[860px]">
            <Crumbs items={crumbs.map((c) => ({ label: c.label, href: "href" in c ? c.href : undefined }))} />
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
          <div className="article-body" dangerouslySetInnerHTML={{ __html: a.html }} />
        </div>
      </article>
      {more.length > 0 && (
        <Section tone="cream">
          <SectionHead eyebrow={section.label} title="Keep reading" />
          <ArticleGrid items={more} showDate={a.kind === "post"} />
          <CtaStrip ask="Ask a question on WhatsApp" />
        </Section>
      )}
    </>
  );
}
