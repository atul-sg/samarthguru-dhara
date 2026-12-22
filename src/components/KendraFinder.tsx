"use client";

import { useEffect, useMemo, useState } from "react";
import { Mail, MapPin, Navigation, Phone, Search, User } from "lucide-react";
import type { Kendra } from "@/lib/cal";
import { mapUrl } from "./home/CentresPreview";
import { useLocalize } from "@/i18n/client";

const NOT_SET = "State not set";

const lines = (k: Kendra) =>
  [k.address?.line1, k.address?.line2, k.address?.line3, k.address?.zipcode]
    .map((s) => (s || "").trim())
    .filter((s, i, a) => s && s.toUpperCase() !== "ONLINE" && a.indexOf(s) === i)
    .join(", ");

export default function KendraFinder({ kendras }: { kendras: Kendra[] }) {
  const L = useLocalize();
  const rows = useMemo(() => kendras.filter((k) => k.name && k.name.toUpperCase() !== "ONLINE"), [kendras]);
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("q");
    if (p) setQ(p);
  }, []);

  const countries = useMemo(() => count(rows.map((k) => k.country?.name || "Other")), [rows]);
  const inCountry = rows.filter((k) => !country || k.country?.name === country);
  const states = useMemo(() => count(inCountry.map((k) => k.state?.name).filter((s) => s && s !== NOT_SET) as string[]), [inCountry]);
  const inState = inCountry.filter((k) => !state || k.state?.name === state);
  const cities = useMemo(() => [...new Set(inState.map((k) => (k.city || "").trim()).filter(Boolean))].sort(), [inState]);

  const needle = q.trim().toLowerCase();
  const list = inState
    .filter((k) => !city || k.city?.trim() === city)
    .filter((k) => !needle || `${k.name} ${k.city} ${k.state?.name} ${k.country?.name} ${lines(k)}`.toLowerCase().includes(needle))
    .sort((a, b) => (a.country?.name || "").localeCompare(b.country?.name || "") || (a.state?.name || "").localeCompare(b.state?.name || "") || a.name.localeCompare(b.name));

  // group by country → state
  const groups = new Map<string, Map<string, Kendra[]>>();
  for (const k of list) {
    const c = k.country?.name || "Other";
    const s = k.state?.name && k.state.name !== NOT_SET ? k.state.name : "";
    if (!groups.has(c)) groups.set(c, new Map());
    const g = groups.get(c)!;
    if (!g.has(s)) g.set(s, []);
    g.get(s)!.push(k);
  }

  return L(
    <div>
      <div className="mb-6 grid gap-3 rounded-lg bg-white p-5 shadow-soft md:grid-cols-[1fr_1fr_1fr_1.4fr_auto]">
        <select className="input" value={country} onChange={(e) => (setCountry(e.target.value), setState(""), setCity(""))} aria-label="Country">
          <option value="">All countries</option>
          {countries.map(([n, c]) => (
            <option key={n} value={n}>
              {n} ({c})
            </option>
          ))}
        </select>
        <select className="input" value={state} onChange={(e) => (setState(e.target.value), setCity(""))} aria-label="State" disabled={!states.length}>
          <option value="">All states</option>
          {states.map(([n, c]) => (
            <option key={n} value={n}>
              {n} ({c})
            </option>
          ))}
        </select>
        <select className="input" value={city} onChange={(e) => setCity(e.target.value)} aria-label="City">
          <option value="">All cities</option>
          {cities.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <label className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or city" />
        </label>
        <button className="btn btn-ghost btn-sm self-center" onClick={() => (setCountry(""), setState(""), setCity(""), setQ(""))}>
          Clear
        </button>
      </div>
      <p className="mb-6 font-semibold text-forest">{list.length} centres found</p>

      {[...groups.entries()].map(([c, states]) => (
        <div key={c} className="mb-10">
          <h3 className="mb-1 text-2xl text-forest">{c}</h3>
          <p className="mb-4 text-sm text-muted">
            {total(states)} {total(states) === 1 ? "Dhyan Kendra" : "Dhyan Kendras"}
          </p>
          {[...states.entries()].map(([s, ks]) => (
            <div key={s || "—"} className="mb-6">
              {s && (
                <h4 className="mb-3 flex items-center gap-2 font-head text-base text-ink">
                  {s} <span className="rounded-full bg-mist px-2 text-xs text-muted">{ks.length}</span>
                </h4>
              )}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {ks.map((k) => (
                  <article key={k.id} className="flex flex-col gap-1.5 rounded-lg bg-white p-5 shadow-soft">
                    <b className="font-head text-ink">{k.name}</b>
                    {k.city && (
                      <span className="flex items-center gap-1.5 text-sm text-forest">
                        <MapPin size={14} /> {k.city}
                      </span>
                    )}
                    {lines(k) && <p className="text-sm text-muted">{lines(k)}</p>}
                    {k.coordinator?.name && (
                      <span className="flex items-center gap-1.5 text-sm text-ink">
                        <User size={13} /> {k.coordinator.name}
                        {k.coordinator.phone && !k.phones?.includes(k.coordinator.phone) && (
                          <a href={`tel:${k.coordinator.phone}`} className="ml-1">
                            {k.coordinator.phone}
                          </a>
                        )}
                      </span>
                    )}
                    <div className="grid gap-0.5 text-sm">
                      {k.phones?.map((p) => (
                        <a key={p} href={`tel:${p}`} className="inline-flex items-center gap-1.5">
                          <Phone size={13} /> {p}
                        </a>
                      ))}
                      {k.email && k.email.includes("@") && (
                        <a href={`mailto:${k.email}`} className="inline-flex items-center gap-1.5 break-all">
                          <Mail size={13} /> {k.email}
                        </a>
                      )}
                    </div>
                    <div className="mt-auto flex gap-2 pt-2">
                      <a href={mapUrl(k)} target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
                        <Navigation size={14} /> Directions
                      </a>
                      {k.phones?.[0] && (
                        <a href={`tel:${k.phones[0]}`} className="btn btn-leaf btn-sm">
                          <Phone size={14} /> Call
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

const total = (states: Map<string, Kendra[]>) => [...states.values()].reduce((n, ks) => n + ks.length, 0);

function count(values: string[]): [string, number][] {
  const m = new Map<string, number>();
  for (const v of values) m.set(v, (m.get(v) || 0) + 1);
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}
