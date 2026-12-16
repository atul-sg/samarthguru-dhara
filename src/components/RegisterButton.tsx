"use client";

/**
 * "Register" for a scheduled program, opened in a popup so seekers stay on the site.
 * - Online programs: the calendar's own booking page, shown inside the popup.
 * - Residential programs (no online booking): a short registration form sent to the ashram team.
 * Without JavaScript the button is a plain link to the booking page or WhatsApp.
 */
import { useEffect, useRef, useState } from "react";
import { CalendarDays, CheckCircle2, ExternalLink, Loader2, MapPin, Send, X } from "lucide-react";
import { postForm } from "@/lib/client-api";
import { registerLink, type RegisterProgram } from "@/lib/register";
import { dateRange } from "@/lib/format";
import { WhatsappIcon } from "./SocialIcons";

export default function RegisterButton({
  program,
  className = "btn btn-leaf btn-sm",
  children,
}: {
  program: RegisterProgram;
  className?: string;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const link = registerLink(program);
  return (
    <>
      <a
        href={link.href}
        target="_blank"
        rel="noopener"
        className={className}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let "open in new tab" work
          e.preventDefault();
          setOpen(true);
        }}
      >
        {children ?? "Register"}
      </a>
      {open && <RegisterDialog program={program} onClose={() => setOpen(false)} />}
    </>
  );
}

function RegisterDialog({ program: p, onClose }: { program: RegisterProgram; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const online = Boolean(p.booking_url);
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

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="reg-title"
      className="m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-ink/60 backdrop:backdrop-blur-[2px] sm:m-auto sm:h-[min(860px,92dvh)] sm:max-w-2xl sm:rounded-lg"
    >
      <div className="flex h-full flex-col overflow-hidden bg-white sm:rounded-lg sm:shadow-soft">
        <header className="flex items-start gap-3 border-b border-gold bg-cream px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0 flex-1">
            <p className="font-head text-xs font-bold uppercase tracking-wide text-forest">
              Register · {online ? "Online program" : "Residential retreat"}
            </p>
            <h2 id="reg-title" className="truncate text-xl text-ink sm:text-2xl">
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
        {online ? <BookingFrame url={p.booking_url} /> : <ResidentialForm p={p} dates={dates} />}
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

function ResidentialForm({ p, dates }: { p: RegisterProgram; dates: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const wa = registerLink({ ...p, booking_url: "" }).href;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await postForm("/api/register/", { ...data, program: p.title, code: p.code, dates, venue: p.venue });
    if (res.ok) {
      setMsg(res.message || "Thank you. The ashram team will call you to confirm.");
      setState("done");
    } else {
      setError(res.error);
      setState("idle");
    }
  }

  if (state === "done")
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex items-start gap-3 rounded-lg bg-leaf/10 p-6 text-forest">
          <CheckCircle2 className="shrink-0" />
          <p>{msg}</p>
        </div>
      </div>
    );

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        <p className="mb-5 text-[0.95rem] text-muted">
          Send your details and the ashram team will call you to confirm your place, stay and contribution.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="field sm:col-span-2">
            <label htmlFor="rg-name">Full name *</label>
            <input id="rg-name" name="name" required className="input" autoComplete="name" />
          </div>
          <div className="field">
            <label htmlFor="rg-phone">Phone / WhatsApp *</label>
            <input id="rg-phone" name="phone" type="tel" required inputMode="tel" className="input" autoComplete="tel" />
          </div>
          <div className="field">
            <label htmlFor="rg-email">Email *</label>
            <input id="rg-email" name="email" type="email" required className="input" autoComplete="email" />
          </div>
          <div className="field">
            <label htmlFor="rg-city">City</label>
            <input id="rg-city" name="city" className="input" autoComplete="address-level2" />
          </div>
          <div className="field">
            <label htmlFor="rg-people">People attending</label>
            <select id="rg-people" name="people" className="input" defaultValue="1">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </div>
          <div className="field sm:col-span-2">
            <label htmlFor="rg-message">Anything we should know?</label>
            <textarea id="rg-message" name="message" rows={3} className="input" placeholder="Earlier programs done, arrival time, room needs…" />
          </div>
        </div>
        {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-line bg-white px-4 py-3 sm:px-6">
        <button type="submit" className="btn btn-leaf flex-1 sm:flex-none" disabled={state === "busy"}>
          <Send size={17} /> {state === "busy" ? "Sending…" : "Send registration"}
        </button>
        <a href={wa} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
          <WhatsappIcon width={16} height={16} /> or register on WhatsApp
        </a>
        {p.venue_phone && (
          <a href={`tel:${p.venue_phone}`} className="text-sm text-muted">
            Call {p.venue_phone}
          </a>
        )}
      </div>
    </form>
  );
}
