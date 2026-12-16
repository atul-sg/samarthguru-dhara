import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap max-w-xl py-16 text-center">
        <p className="eyebrow justify-center">Lost the path?</p>
        <h1 className="h2 mb-4">This page could not be found</h1>
        <p className="lead mx-auto mb-8">It may have moved, or a programme may no longer be scheduled.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-forest">
            Go home
          </Link>
          <Link href="/upcoming-program/" className="btn btn-ghost">
            See all programs
          </Link>
        </div>
      </div>
    </section>
  );
}
