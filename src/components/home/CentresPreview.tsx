"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Search } from "lucide-react";
import type { Kendra } from "@/lib/cal";
import { bothWays, useLocalize } from "@/i18n/client";

export const kendraPlace = (k: Kendra) =>
  [k.city, k.state?.code ? k.state.name : "", k.country?.id && k.country.name !== "India" ? k.country.name : ""]
    .filter(Boolean)
    .join(", ");

export const mapUrl = (k: Kendra) =>
  "https://maps.google.com/?q=" + encodeURIComponent([k.name, k.city, k.state?.code ? k.state.name : "", k.country?.id ? k.country.name : ""].filter(Boolean).join(", "));

export default function CentresPreview({ kendras }: { kendras: Kendra[] }) {
  const L = useLocalize();
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const rows = kendras.filter((k) => k.city && k.name.toUpperCase() !== "ONLINE");
    const needle = q.trim().toLowerCase();
    const hits = needle ? rows.filter((k) => bothWays(L, [k.name, k.city, k.state?.name, k.country?.name]).includes(needle)) : rows;
    return hits.sort((a, b) => a.name.localeCompare(b.name));
  }, [kendras, q, L]);

  return L(
    <div className="rounded-lg bg-white p-6 shadow-soft">
      <label className="relative mb-4 block">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a city or state" className="input pl-10" />
      </label>
      <ul className="grid gap-x-6 sm:grid-cols-2">
        {list.slice(0, 8).map((k) => (
          <li key={k.id} className="border-b border-line py-3">
            <b className="font-head text-ink">{k.name}</b>
            <p className="text-sm text-muted">{kendraPlace(k)}</p>
            <div className="mt-1 flex gap-4 text-sm">
              {k.phones?.[0] && (
                <a href={`tel:${k.phones[0]}`} className="inline-flex items-center gap-1">
                  <Phone size={14} /> {k.phones[0]}
                </a>
              )}
              <a href={mapUrl(k)} target="_blank" rel="noopener" className="inline-flex items-center gap-1">
                <MapPin size={14} /> Map
              </a>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">
        Showing {Math.min(8, list.length)} of {list.length}.{" "}
        <Link href={`/centres/${q ? `?q=${encodeURIComponent(q)}` : ""}`} className="font-semibold">
          See all Dhyan Kendras
        </Link>
      </p>
    </div>
  );
}
