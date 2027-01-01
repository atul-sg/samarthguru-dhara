"use client";

/**
 * "Book" for a scheduled program: the calendar's own booking page, opened in a popup so seekers stay on the site.
 * Shows nothing for a program that can't be booked online (only online and Murthal programs can).
 * Without JavaScript the button is a plain link to the booking page.
 */
import { useEffect, useRef, useState } from "react";
import { CalendarDays, ExternalLink, Loader2, MapPin, X } from "lucide-react";
import type { Bookable } from "@/lib/booking";
import { dateRange } from "@/lib/format";
import { trackBooking } from "@/lib/track";
import { useLang, useLocalize } from "@/i18n/client";

export default function BookButton({
  program,
  className = "btn btn-leaf btn-sm",
  children,
}: {
  program: Bookable;
  className?: string;
  children?: React.ReactNode;
}) {
  const L = useLocalize();
  const lang = useLang();
  const [open, setOpen] = useState(false);
  if (!program.booking_url) return null;
  // On a Hindi page the calendar's booking form opens in Hindi too.
  const url = lang === "hi" ? `${program.booking_url}${program.booking_url.includes("?") ? "&" : "?"}lang=hi` : program.booking_url;
  return L(
    <>
      <a
        href={url}
        target="_blank"
        rel="noopener"
        className={className}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let "open in new tab" work
          e.preventDefault();
          setOpen(true);
        }}
      >
        {children ?? "Book"}
      </a>
      {open && <BookDialog program={program} url={url} onClose={() => setOpen(false)} />}
    </>
  );
}

function BookDialog({ program: p, url, onClose }: { program: Bookable; url: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const online = p.mode === "Online";
  const dates = dateRange(p.start_date, p.end_date);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    d.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const calendar = new URL(url).origin;
    const listen = (e: MessageEvent) => {
      if (e.origin === calendar) trackBooking(e.data);
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, [url]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="book-title"
      className="m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-ink/60 backdrop:backdrop-blur-[2px] sm:m-auto sm:h-[min(860px,92dvh)] sm:max-w-2xl sm:rounded-lg"
    >
      <div className="flex h-full flex-col overflow-hidden bg-white sm:rounded-lg sm:shadow-soft">
        <header className="flex items-start gap-3 border-b border-gold bg-cream px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0 flex-1">
            <p className="font-head text-xs font-bold uppercase tracking-wide text-forest">
              Book · {online ? "Online program" : "Residential retreat"}
            </p>
            <h2 id="book-title" className="truncate text-xl text-ink sm:text-2xl">
              {p.title}
            </h2>
            <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted">
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={14} /> {dates}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin size={14} /> {online ? "Online" : p.venue}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-ink shadow-sm hover:bg-mist"
            aria-label="Close"
            autoFocus
          >
            <X size={20} />
          </button>
        </header>
        <BookingFrame url={url} />
      </div>
    </dialog>
  );
}

function BookingFrame({ url }: { url: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      <div className="relative flex-1 bg-white">
        {!loaded && (
          <div className="absolute inset-0 grid place-items-center text-muted">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="animate-spin" size={20} /> Loading the booking form…
            </span>
          </div>
        )}
        <iframe
          src={url}
          title="Program booking"
          onLoad={() => setLoaded(true)}
          className="h-full w-full border-0"
          allow="payment"
        />
      </div>
      <p className="border-t border-line px-4 py-2 text-center text-xs text-muted">
        Secure booking by Samarthguru Dhara&apos;s calendar.{" "}
        <a href={url} target="_blank" rel="noopener" className="inline-flex items-center gap-0.5">
          Open in a new tab <ExternalLink size={12} />
        </a>
      </p>
    </>
  );
}
