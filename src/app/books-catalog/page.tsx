import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageHead, Section, SectionHead } from "@/components/ui";
import BookCard from "@/components/BookCard";
import { BOOKS } from "@/lib/content";
import { PHOTOS } from "@/lib/site";

export const metadata: Metadata = pageMeta("/books-catalog/");

export default function BooksPage() {
  const byLang = new Map<string, typeof BOOKS>();
  for (const b of BOOKS) byLang.set(b.language, [...(byLang.get(b.language) ?? []), b]);
  const groups = [...byLang.entries()].sort((a, b) => b[1].length - a[1].length);
  return (
    <>
      <PageHead
        crumbs={[{ label: "Books" }]}
        eyebrow="Words that light the path"
        title="Books by Samarthguru"
        lead="Wisdom of Dhyan Yoga, Gyan and Bhakti, written by Samarthguru Siddharth Aulia. Delivered to your home across India."
        image={PHOTOS.candle}
      />
      {groups.map(([lang, books], i) => (
        <Section key={lang} tone={i % 2 ? "cream" : "plain"}>
          <SectionHead
            eyebrow={`${books.length} ${books.length === 1 ? "book" : "books"}`}
            title={`Books in ${lang}`}
            lead={i === 0 ? "Open a book to read what it covers, then order a copy. We confirm the price and delivery when we call you." : undefined}
          />
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {books.map((b) => (
              <BookCard key={b.code} book={b} />
            ))}
          </div>
        </Section>
      ))}
    </>
  );
}
