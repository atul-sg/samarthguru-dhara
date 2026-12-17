"use client";

/**
 * Booking form for a one-hour Zoom consultation with a Spiritual Guide.
 * 1. The seeker enters a mobile or diary number and the CRM fills in their member details
 *    (or they type them in if they are not a member yet).
 * 2. They choose an Acharya, a day and a free hour.
 * 3. They confirm; the CRM stores the booking and the team sends the Zoom link and payment details.
 */
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Clock, Loader2, Search, UserRound, Video } from "lucide-react";
import { postForm } from "@/lib/client-api";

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
  const [done, setDone] = useState<Record<string, unknown> | null>(null);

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
    if (res.ok) {
      const booking = (res.data?.booking as Record<string, unknown>) || {};
      if (booking.consultationType === "followup" || booking.consultationType === "new") setKind(booking.consultationType);
      setDone(booking);
      setState("done");
    } else {
      setError(res.error);
      setState("idle");
      if (/taken|booked|available/i.test(res.error)) setReload((n) => n + 1); // that hour just went; show the fresh list
    }
  }

  if (state === "done" && done)
    return (
      <div className="rounded-lg bg-white p-6 shadow-soft sm:p-8">
        <div className="flex items-start gap-3 text-forest">
          <CheckCircle2 className="mt-1 shrink-0" />
          <div>
            <h3 className="text-2xl">Your consultation is booked</h3>
            <p className="mt-2 text-ink">
              {chosen?.name} · {dayLabel(date)} · {timeLabel(time)} India time · 1 hour on Zoom
            </p>
            {done.reference ? <p className="mt-1 text-muted">Booking reference: <strong>{String(done.reference)}</strong></p> : null}
            <p className="mt-1 text-muted">
              Contribution: <strong>{money(currency, Number(done.amount) || fee)}</strong> ({kind === "new" ? "first consultation" : "follow-up"})
            </p>
            <p className="mt-4">
              The team will send the Zoom link and how to offer the contribution to your registered mobile and email. Please join a
              few minutes early, from a quiet place.
            </p>
          </div>
        </div>
      </div>
    );

  return (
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
                    className={`rounded-md border px-3 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through ${
                      time === s.start ? "border-forest bg-forest text-white" : "border-line hover:border-forest/40"
                    }`}
                  >
                    {timeLabel(s.start)}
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
          {state === "busy" ? <Loader2 size={17} className="animate-spin" /> : <CheckCircle2 size={17} />} Book consultation
        </button>
      </div>
    </div>
  );
}
