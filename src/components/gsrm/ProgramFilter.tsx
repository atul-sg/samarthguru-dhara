"use client";

/** The four GSRM programs as cards, with buttons that show one of them at a time. */
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Flower2, GraduationCap, HeartPulse, type LucideIcon } from "lucide-react";
import InquiryButton from "./InquiryButton";
import { GSRM_PROGRAMS } from "@/lib/gsrm";
import { useLocalize } from "@/i18n/client";

const ICONS: Record<string, LucideIcon> = {
  "sahaj-yoga": Flower2,
  "mental-health": HeartPulse,
  "stress-management": Briefcase,
  pragyacharya: GraduationCap,
};

export default function ProgramFilter() {
  const L = useLocalize();
  const [shown, setShown] = useState("all");
  const programs = GSRM_PROGRAMS.filter((p) => shown === "all" || p.id === shown);
  return L(
    <>
      <div className="mb-8 flex flex-wrap justify-center gap-2.5" role="group" aria-label="Choose a program">
        {[{ id: "all", name: "All programs" }, ...GSRM_PROGRAMS].map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={shown === p.id}
            onClick={() => setShown(p.id)}
            className={`min-h-11 cursor-pointer rounded-full border px-5 font-head text-[15px] font-semibold transition ${
              shown === p.id ? "border-forest bg-forest text-white" : "border-forest/25 bg-white text-forest hover:bg-forest/5"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>
      <div className={`grid gap-6 ${shown === "all" ? "md:grid-cols-2" : "mx-auto max-w-3xl"}`}>
        {programs.map((p) => {
          const Icon = ICONS[p.id];
          return (
            <article key={p.id} className="card p-7 sm:p-8">
              <div className="mb-4 flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cream text-forest">
                  <Icon size={24} />
                </span>
                <h3 className="text-2xl">{p.name}</h3>
              </div>
              <p className="serif mb-4 text-[1.35rem] leading-snug text-forest">{p.tagline}</p>
              <p className="mb-5 text-muted">{p.text}</p>
              <div className="mb-5 rounded-sm bg-cream-soft px-5 py-4">
                <h4 className="mb-1 text-[15px]">Who it is for</h4>
                <p className="text-[15px] text-muted">{p.audience}</p>
              </div>
              <h4 className="mb-3 text-[15px]">Key focus areas</h4>
              <ul className="mb-7 grid gap-x-5 gap-y-2 text-[15px] sm:grid-cols-2">
                {p.focus.map((f) => (
                  <li key={f} className="flex items-baseline gap-2.5">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-gold" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
                <InquiryButton topic={p.name} className="btn btn-leaf !whitespace-normal">
                  {p.action}
                </InquiryButton>
                {p.id === "sahaj-yoga" && (
                  <Link href="/samarthguru-sahaj-yoga/" className="inline-flex items-center gap-1.5 font-semibold">
                    See the 28 levels <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
