import type { Metadata } from "next";
import { SITE_URL, ldJson, snippet } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Crumbs, Section } from "@/components/ui";
import BookOrderForm from "@/components/BookOrderForm";
import BookCard, { bookSlug } from "@/components/BookCard";
import { BOOKS } from "@/lib/content";
import { codeFromSlug, rupees } from "@/lib/format";
import { languageAlternates } from "@/i18n/config";

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => BOOKS.find((b) => b.code === codeFromSlug(slug));

export function generateStaticParams() {
  return BOOKS.map((b) => ({ slug: bookSlug(b) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = find((await params).slug);
  if (!b) return { title: "Book" };
  // Kept under ~60 characters so Google shows it whole: the longest form that fits.
  const title =
    [`${b.title}: Book by Samarthguru Siddharth Aulia`, `${b.title}: Book by Samarthguru Siddharth`, `${b.title} | Samarthguru Dhara Books`].find(
      (t) => t.length <= 60,
    ) || b.title;
  const url = `/books-catalog/${bookSlug(b)}/`;
  const facts = [`A ${b.language} book by Samarthguru Siddharth Aulia`, b.pages ? `${b.pages} pages` : "", b.price ? `₹${b.price}` : ""]
    .filter(Boolean)
    .join(", ");
  // The blurb, then as many of the facts as fit in a 160-character snippet.
  let description = snippet(b.blurb, 160);
  for (const extra of [`${facts}.`, "Order online from Samarthguru Dhara."]) {
    if (`${description} ${extra}`.length <= 160) description = `${description} ${extra}`;
  }
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, ...languageAlternates(url) },
    openGraph: { title, description, url, type: "book", siteName: "Samarthguru Dhara", locale: "en_IN", images: [{ url: b.cover, alt: b.title }] },
    twitter: { card: "summary_large_image", title, description, images: [b.cover] },
  };
}

export default async function BookPage({ params }: Props) {
  const book = find((await params).slug);
  if (!book) notFound();
  const more = BOOKS.filter((b) => b.code !== book.code).slice(0, 5);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title,
    author: { "@type": "Person", name: book.author },
    inLanguage: book.language,
    image: book.cover.startsWith("/") ? SITE_URL + book.cover : book.cover,
    description: book.blurb,
    url: `${SITE_URL}/books-catalog/${bookSlug(book)}/`,
    ...(book.pages ? { numberOfPages: book.pages } : {}),
    publisher: { "@id": `${SITE_URL}/#organization` },
    ...(book.price ? { offers: { "@type": "Offer", price: book.price, priceCurrency: "INR", availability: "https://schema.org/InStock" } } : {}),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <Section>
        <Crumbs items={[{ label: "Books", href: "/books-catalog/" }, { label: book.title }]} />
        <div className="grid items-start gap-10 md:grid-cols-[300px_1fr] lg:grid-cols-[320px_1fr_340px]">
          <div className="rounded-lg bg-mist p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={book.cover} alt={book.title} className="mx-auto w-full rounded-sm shadow-xl" />
          </div>
          <div>
            <h1 className="mb-2 text-forest" style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>
              {book.title}
            </h1>
            <p className="mb-4 text-muted">by {book.author}</p>
            <p className="mb-5 font-head text-2xl font-bold">{book.price ? rupees(book.price) : "Price on request"}</p>
            <p className="mb-6 text-[1.05rem] text-muted">{book.blurb}</p>
            <dl className="grid w-fit grid-cols-2 gap-x-8 gap-y-2 text-[0.95rem]">
              <dt className="text-muted">Language</dt>
              <dd className="font-semibold">{book.language}</dd>
              {book.pages && (
                <>
                  <dt className="text-muted">Pages</dt>
                  <dd className="font-semibold">{book.pages}</dd>
                </>
              )}
              <dt className="text-muted">Delivery</dt>
              <dd className="font-semibold">Across India</dd>
            </dl>
          </div>
          <aside className="rounded-lg bg-white p-6 shadow-soft md:col-span-2 lg:col-span-1">
            <h2 className="mb-4 text-xl">Order this book</h2>
            <BookOrderForm book={book} />
          </aside>
        </div>
      </Section>
      <Section tone="cream">
        <h2 className="h2 mb-8">More by Samarthguru</h2>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {more.map((b) => (
            <BookCard key={b.code} book={b} />
          ))}
        </div>
      </Section>
    </>
  );
}
