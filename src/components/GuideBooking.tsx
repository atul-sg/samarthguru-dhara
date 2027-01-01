"use client";

/**
 * Booking form for a one-hour Zoom consultation with a Spiritual Guide.
 * 1. The seeker enters a mobile or diary number and the CRM fills in their member details
 *    (or they type them in if they are not a member yet).
 * 2. They choose an Acharya, a day and a free hour.
 * 3. They pay the contribution on the calendar's payment page (sg-sched, Razorpay), shown in a popup.
 *    The booking is saved in the CRM only once the payment goes through; the page then tells us here.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, CheckCircle2, Clock, CreditCard, ExternalLink, Loader2, Search, UserRound, Video, X } from "lucide-react";
import { postForm } from "@/lib/client-api";
import { trackPurchase } from "@/lib/track";
import { useLocalize } from "@/i18n/client";

export type GuideOption = { id: number; name: string; title: string; photo: string; languages: string[] };
type Fees = { new: { INR: number; USD: number }; followup: { INR: number; USD: number } };

type Member = {
  name: string;
  diaryNo?: string | null;
  phone?: string | null; // masked
  email?: string | null; // masked
  city?: string | null;
};
type Slot = { start: string; end: string; available: boolean };

const money = (cur: "INR" | "USD", n: number) => (cur === "INR" ? `₹${n.toLocaleString("en-IN")}` : `$${n}`);
const istToday = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const dayLabel = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const timeLabel = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export default function GuideBooking({ guides, fees, initialGuide }: { guides: GuideOption[]; fees: Fees; initialGuide?: number }) {
  const L = useLocalize();
  const bookable = guides;

  // step 1: who
  const [query, setQuery] = useState("");
  const [lookup, setLookup] = useState<"idle" | "busy" | "found" | "missing">("idle");
  const [member, setMember] = useState<Member | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [kind, setKind] = useState<"new" | "followup">("new");
  const [guest, setGuest] = useState({ name: "", email: "", phone: "", city: "" });

  // step 2: with whom and when
  const [guide, setGuide] = useState<number>(initialGuide || 0);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slotsBusy, setSlotsBusy] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [time, setTime] = useState("");
  const [reload, setReload] = useState(0);

  // step 3: confirm
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [topic, setTopic] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ reference: string; slotTaken: boolean; paymentId: string } | null>(null);
  const [payUrl, setPayUrl] = useState("");

  const days = useMemo(() => {
    const t = istToday();
    return Array.from({ length: 21 }, (_, i) => addDays(t, i + 1));
  }, []);

  useEffect(() => {
    if (initialGuide) setGuide(initialGuide);
  }, [initialGuide]);

  useEffect(() => {
    setTime("");
    setSlots(null);
    setSlotsError("");
    if (!guide || !date) return;
    let live = true;
    setSlotsBusy(true);
    fetch(`/api/spiritual-guide/slots?guide=${guide}&date=${date}`)
      .then((r) => r.json())
      .then((j) => {
        if (!live) return;
        if (j.success) setSlots(j.slots || []);
        else setSlotsError(j.error || "We couldn't load the free times.");
      })
      .catch(() => live && setSlotsError("We couldn't load the free times."))
      .finally(() => live && setSlotsBusy(false));
    return () => {
      live = false;
    };
  }, [guide, date, reload]);

  async function find(e: React.FormEvent) {
    e.preventDefault();
    setLookupError("");
    setLookup("busy");
    const res = await postForm("/api/spiritual-guide/lookup", { query });
    if (res.ok && res.data?.found) {
      setMember(res.data.member as Member);
      setKind(res.data.consultationType === "followup" ? "followup" : "new");
      setLookup("found");
    } else if (res.ok && res.data?.message) {
      setLookupError(String(res.data.message));
      setLookup("idle");
    } else if (res.ok) {
      setMember(null);
      setKind("new");
      setLookup("missing");
    } else {
      setLookupError(res.error);
      setLookup("idle");
    }
  }

  const who = lookup === "found" || (lookup === "missing" && guest.name && guest.email && guest.phone);
  const fee = fees[kind][currency];
  const chosen = bookable.find((g) => g.id === guide);

  async function book() {
    setError("");
    setState("busy");
    const res = await postForm("/api/spiritual-guide/book", {
      query,
      guide,
      date,
      time,
      currency,
      topic,
      ...(lookup === "missing" ? { guest: true, ...guest } : {}),
    });
    if (res.ok && typeof res.data?.payUrl === "string") {
      const quote = (res.data.quote as Record<string, unknown>) || {};
      if (quote.consultationType === "followup" || quote.consultationType === "new") setKind(quote.consultationType);
      setPayUrl(res.data.payUrl);
      setState("idle");
    } else if (res.ok) {
      setError("The payment page could not be opened. Please try again.");
      setState("idle");
    } else {
      setError(res.error);
      setState("idle");
      if (/taken|booked|available/i.test(res.error)) setReload((n) => n + 1); // that hour just went; show the fresh list
    }
  }

  function paid(r: { reference: string; slotTaken: boolean; paymentId: string }) {
    setPayUrl("");
    setDone(r);
    if (!r.slotTaken) trackPurchase({ paymentId: r.paymentId, amount: fee, currency });
    setState("done");
  }

  if (state === "done" && done)
    return L(done.slotTaken ? (
      <div className="rounded-lg bg-white p-6 shadow-soft sm:p-8">
        <div className="flex items-start gap-3 text-forest">
          <CheckCircle2 className="mt-1 shrink-0" />
          <div>
            <h3 className="text-2xl">We received your contribution</h3>
            <p className="mt-2 text-ink">
              The hour you chose was booked by someone else while you were paying. The team will contact you to choose another
              time with {chosen?.name}, or refund you.
            </p>
            {done.reference ? <p className="mt-1 text-muted">Reference: <strong>{done.reference}</strong></p> : null}
            {done.paymentId ? <p className="mt-1 text-muted">Payment id: {done.paymentId}</p> : null}
          </div>
        </div>
      </div>
    ) : (
      <div className="rounded-lg bg-white p-6 shadow-soft sm:p-8">
        <div className="flex items-start gap-3 text-forest">
          <CheckCircle2 className="mt-1 shrink-0" />
          <div>
            <h3 className="text-2xl">Your consultation is booked</h3>
            <p className="mt-2 text-ink">
              {chosen?.name} · {dayLabel(date)} · {timeLabel(time)} India time · 1 hour on Zoom
            </p>
            {done.reference ? <p className="mt-1 text-muted">Booking reference: <strong>{done.reference}</strong></p> : null}
            <p className="mt-1 text-muted">
              Contribution received: <strong>{money(currency, fee)}</strong> ({kind === "new" ? "first consultation" : "follow-up"})
              {done.paymentId ? ` · payment id ${done.paymentId}` : ""}
            </p>
            <p className="mt-4">
              The team will send the Zoom link to your registered mobile and email. Please join a few minutes early, from a quiet
              place.
            </p>
          </div>
        </div>
      </div>
    ));

  return L(
    <div className="grid grid-cols-1 gap-6">
      {/* 1. Member */}
      <div className="rounded-lg bg-white p-6 shadow-soft">
        <h3 className="mb-1 flex items-center gap-2 text-xl"><UserRound size={20} className="text-forest" /> 1. Your details</h3>
        <p className="mb-4 text-sm text-muted">Enter the mobile number or diary number you registered with, and we will fill in your details.</p>
        <form onSubmit={find} className="flex flex-wrap gap-3">
          <input
            className="input min-w-0 flex-1"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (lookup !== "idle") setLookup("idle");
            }}
            placeholder="Mobile number or diary number"
            aria-label="Mobile number or diary number"
            inputMode="text"
            autoComplete="tel"
            required
          />
          <button className="btn btn-leaf" disabled={lookup === "busy"}>
            {lookup === "busy" ? <Loader2 size={17} className="animate-spin" /> : <Search size={17} />} Find me
          </button>
        </form>
        {lookupError && <p className="mt-3 text-sm text-red-700">{lookupError}</p>}

        {lookup === "found" && member && (
          <dl className="mt-5 grid gap-x-6 gap-y-2 rounded-md bg-cream-soft p-4 text-sm sm:grid-cols-2">
            <div><dt className="text-muted">Name</dt><dd className="font-semibold">{member.name}</dd></div>
            {member.diaryNo && <div><dt className="text-muted">Diary number</dt><dd className="font-semibold">{member.diaryNo}</dd></div>}
            {member.phone && <div><dt className="text-muted">Mobile</dt><dd>{member.phone}</dd></div>}
            {member.email && <div><dt className="text-muted">Email</dt><dd>{member.email}</dd></div>}
            {member.city && <div><dt className="text-muted">City</dt><dd>{member.city}</dd></div>}
            <div>
              <dt className="text-muted">Consultation</dt>
              <dd className="font-semibold text-forest">{kind === "new" ? "First consultation" : "Follow-up consultation"}</dd>
            </div>
          </dl>
        )}

        {lookup === "missing" && (
          <div className="mt-5">
            <p className="mb-3 text-sm">We couldn&apos;t find that number in the member list. You can still book as a new seeker:</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["name", "Name *", "text", "name"],
                  ["email", "Email *", "email", "email"],
                  ["phone", "Mobile (with country code) *", "tel", "tel"],
                  ["city", "City", "text", "address-level2"],
                ] as const
              ).map(([k, label, type, ac]) => (
                <div key={k} className="field">
                  <label htmlFor={`sg-${k}`}>{label}</label>
                  <input
                    id={`sg-${k}`}
                    type={type}
                    autoComplete={ac}
                    className="input"
                    value={guest[k]}
                    onChange={(e) => setGuest({ ...guest, [k]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Acharya, day, hour */}
      <div className={`rounded-lg bg-white p-6 shadow-soft ${who ? "" : "pointer-events-none opacity-50"}`} aria-disabled={!who}>
        <h3 className="mb-4 flex items-center gap-2 text-xl"><CalendarDays size={20} className="text-forest" /> 2. Acharya, date and time</h3>
        {bookable.length === 0 ? (
          <p className="text-muted">Online booking opens shortly. Until then, please message us on WhatsApp to book.</p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              {bookable.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGuide(g.id)}
                  aria-pressed={guide === g.id}
                  className={`flex items-center gap-3 rounded-md border-2 p-3 text-left transition ${
                    guide === g.id ? "border-forest bg-forest/5" : "border-line hover:border-forest/40"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.photo} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                  <span className="font-head font-bold text-ink">{g.name}</span>
                </button>
              ))}
            </div>

            <p className="mb-2 mt-6 font-head text-sm font-semibold">Date</p>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {days.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDate(d)}
                  aria-pressed={date === d}
                  className={`shrink-0 rounded-md border px-3 py-2 text-sm transition ${
                    date === d ? "border-forest bg-forest text-white" : "border-line hover:border-forest/40"
                  }`}
                >
                  {dayLabel(d)}
                </button>
              ))}
            </div>

            <p className="mb-2 mt-4 flex items-center gap-2 font-head text-sm font-semibold"><Clock size={15} /> Time (India time, 1 hour)</p>
            {!guide || !date ? (
              <p className="text-sm text-muted">Choose an Acharya and a date to see the free hours.</p>
            ) : slotsBusy ? (
              <p className="flex items-center gap-2 text-sm text-muted"><Loader2 size={15} className="animate-spin" /> Loading free hours…</p>
            ) : slotsError ? (
              <p className="text-sm text-red-700">{slotsError}</p>
            ) : slots && slots.some((s) => s.available) ? (
              <div className="flex flex-wrap gap-2">
                {slots.map((s) => (
                  <button
                    key={s.start}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setTime(s.start)}
                    aria-pressed={time === s.start}
                    title={s.available ? undefined : "Already booked"}
                    className={`rounded-md border px-3 py-2 text-sm transition disabled:cursor-not-allowed disabled:border-dashed disabled:bg-mist disabled:text-muted ${
                      time === s.start ? "border-forest bg-forest text-white" : "border-line hover:border-forest/40"
                    }`}
                  >
                    {s.available ? timeLabel(s.start) : <><span className="line-through">{timeLabel(s.start)}</span> · Booked</>}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">No free hours on this day. Please try another date.</p>
            )}
          </>
        )}
      </div>

      {/* 3. Confirm */}
      <div className={`rounded-lg bg-white p-6 shadow-soft ${who && time ? "" : "pointer-events-none opacity-50"}`} aria-disabled={!(who && time)}>
        <h3 className="mb-4 flex items-center gap-2 text-xl"><Video size={20} className="text-forest" /> 3. Confirm</h3>
        <div className="field mb-4">
          <label htmlFor="sg-topic">What would you like guidance on? (optional)</label>
          <textarea id="sg-topic" rows={3} className="input" value={topic} onChange={(e) => setTopic(e.target.value)} />
        </div>
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <span className="font-head text-sm font-semibold">Contribution in</span>
          {(["INR", "USD"] as const).map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm">
              <input type="radio" name="sg-cur" checked={currency === c} onChange={() => setCurrency(c)} /> {c === "INR" ? "Indian rupees" : "US dollars"}
            </label>
          ))}
        </div>
        <p className="mb-4 rounded-md bg-cream-soft p-4">
          {chosen ? `${chosen.name} · ` : ""}
          {date ? `${dayLabel(date)} · ` : ""}
          {time ? `${timeLabel(time)} India time · ` : ""}
          <strong>{money(currency, fee)}</strong> ({kind === "new" ? "first consultation" : "follow-up"})
        </p>
        {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
        <button type="button" className="btn btn-leaf" onClick={book} disabled={state === "busy" || !who || !time}>
          {state === "busy" ? <Loader2 size={17} className="animate-spin" /> : <CreditCard size={17} />} Continue to payment
        </button>
        <p className="mt-3 text-sm text-muted">Your consultation is booked as soon as the contribution is paid.</p>
      </div>
      {payUrl && <PayDialog url={payUrl} title={chosen ? `Consultation with ${chosen.name}` : "Consultation"} onClose={() => setPayUrl("")} onPaid={paid} />}
    </div>
  );
}

/** The calendar's payment page in a popup; it tells us (postMessage) once the booking is paid and saved. */
function PayDialog({
  url,
  title,
  onClose,
  onPaid,
}: {
  url: string;
  title: string;
  onClose: () => void;
  onPaid: (r: { reference: string; slotTaken: boolean; paymentId: string }) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [loaded, setLoaded] = useState(false);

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
    const origin = new URL(url).origin;
    const listen = (e: MessageEvent) => {
      if (e.origin !== origin || !e.data || e.data.type !== "sg-guide-paid") return;
      onPaid({ reference: String(e.data.reference || ""), slotTaken: Boolean(e.data.slotTaken), paymentId: String(e.data.paymentId || "") });
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, [url, onPaid]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="pay-title"
      className="m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-ink/60 backdrop:backdrop-blur-[2px] sm:m-auto sm:h-[min(760px,92dvh)] sm:max-w-2xl sm:rounded-lg"
    >
      <div className="flex h-full flex-col overflow-hidden bg-white sm:rounded-lg sm:shadow-soft">
        <header className="flex items-start gap-3 border-b border-gold bg-cream px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0 flex-1">
            <p className="font-head text-xs font-bold uppercase tracking-wide text-forest">Spiritual Guide · Contribution</p>
            <h2 id="pay-title" className="truncate text-xl text-ink sm:text-2xl">{title}</h2>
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
        <div className="relative flex-1 bg-white">
          {!loaded && (
            <div className="absolute inset-0 grid place-items-center text-muted">
              <span className="inline-flex items-center gap-2">
                <Loader2 className="animate-spin" size={20} /> Loading the payment page…
              </span>
            </div>
          )}
          <iframe src={url} title="Pay the contribution" onLoad={() => setLoaded(true)} className="h-full w-full border-0" allow="payment" />
        </div>
        <p className="border-t border-line px-4 py-2 text-center text-xs text-muted">
          Secure payment by Samarthguru Dhara&apos;s calendar.{" "}
          <a href={url} target="_blank" rel="noopener" className="inline-flex items-center gap-0.5">
            Open in a new tab <ExternalLink size={12} />
          </a>
        </p>
      </div>
    </dialog>
  );
}
