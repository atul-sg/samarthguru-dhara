import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageHead, Section } from "@/components/ui";
import BookCard from "@/components/BookCard";
import { BOOKS } from "@/lib/content";
import { PHOTOS } from "@/lib/site";

export const metadata: Metadata = pageMeta("/books-catalog/");

export default function BooksPage() {
  return (
    <>
      <PageHead
        crumbs={[{ label: "Books" }]}
        eyebrow="Words that light the path"
        title="Books by Samarthguru"
        lead="Wisdom of Dhyan Yoga, Gyan and Bhakti, written by Samarthguru Siddharth Aulia. Delivered to your home across India."
        image={PHOTOS.candle}
      />
      <Section>
        <p className="mb-6 font-semibold text-forest">{BOOKS.length} books</p>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {BOOKS.map((b) => (
            <BookCard key={b.code} book={b} />
          ))}
        </div>
      </Section>
    </>
  );
}
