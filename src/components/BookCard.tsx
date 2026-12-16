import Link from "next/link";
import type { Book } from "@/lib/content";
import { slugify, rupees } from "@/lib/format";

export const bookSlug = (b: Book) => `${slugify(b.title)}-${slugify(b.code)}`;

export default function BookCard({ book }: { book: Book }) {
  const href = `/books-catalog/${bookSlug(book)}/`;
  return (
    <article className="card card-link h-full">
      <Link href={href} className="block bg-mist p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={book.cover} alt={book.title} loading="lazy" className="mx-auto aspect-[2/3] w-full rounded-sm object-cover shadow-md" />
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="flex-1 text-[0.98rem] leading-snug">
          <Link href={href} className="text-ink no-underline hover:text-forest">
            {book.title}
          </Link>
        </h3>
        {book.price ? <p className="font-head font-bold text-forest">{rupees(book.price)}</p> : <p className="text-sm text-muted">Price on request</p>}
        <Link href={href} className="btn btn-leaf btn-sm mt-1">
          Buy
        </Link>
      </div>
    </article>
  );
}
