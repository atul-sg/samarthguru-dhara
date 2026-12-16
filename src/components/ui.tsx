/** Building blocks shared by every page. */
import Link from "next/link";
import { SITE_URL, ldJson } from "@/lib/seo";
import { ArrowRight, ChevronLeft, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { WhatsappIcon } from "./SocialIcons";
import { waLink } from "@/lib/site";

export function Eyebrow({ children, light = false, className = "" }: { children: ReactNode; light?: boolean; className?: string }) {
  return <p className={`eyebrow ${light ? "!text-sun" : ""} ${className}`}>{children}</p>;
}

export function Section({
  children,
  tone = "plain",
  className = "",
  id,
}: {
  children: ReactNode;
  tone?: "plain" | "cream" | "mist" | "night" | "sun" | "white";
  className?: string;
  id?: string;
}) {
  const bg = {
    plain: "",
    white: "bg-white",
    cream: "bg-cream",
    mist: "bg-mist",
    night: "bg-night text-white",
    sun: "bg-sun",
  }[tone];
  return (
    <section id={id} className={`section ${bg} ${className}`}>
      <div className="wrap">{children}</div>
    </section>
  );
}

export type Crumb = { label: string; href?: string };

export function Crumbs({ items, light = false }: { items: Crumb[]; light?: boolean }) {
  const back = items.length > 1 ? items[items.length - 2] : { label: "Home", href: "/" };
  const all = [{ label: "Home", href: "/" }, ...items];
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href && i < all.length - 1 ? { item: new URL(c.href, SITE_URL + "/").href } : {}),
    })),
  };
  return (
    <div className={`mb-6 flex flex-wrap items-center gap-4 text-sm ${light ? "text-white/85" : "text-muted"}`}>
      <Link
        href={back.href || "/"}
        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-head font-semibold no-underline transition ${
          light ? "border-white/40 text-white hover:bg-white/10" : "border-forest/30 text-forest hover:bg-forest/5"
        }`}
      >
        <ChevronLeft size={16} /> Back
      </Link>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2">
          {[{ label: "Home", href: "/" }, ...items].map((c, i, arr) => (
            <li key={i} className="flex items-center gap-2">
              {i > 0 && <span className="opacity-50">/</span>}
              {c.href && i < arr.length - 1 ? (
                <Link href={c.href} className={light ? "text-white" : ""}>
                  {c.label}
                </Link>
              ) : (
                <span className="font-semibold">{c.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
    </div>
  );
}

/** The cream page header used on inner pages. */
export function PageHead({
  crumbs,
  eyebrow,
  title,
  lead,
  image,
  imageAlt = "",
}: {
  crumbs: Crumb[];
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  image?: string;
  imageAlt?: string;
}) {
  return (
    <section className="relative border-b border-gold bg-cream pb-14 pt-10">
      <div className="wrap">
        <Crumbs items={crumbs} />
        <div className={image ? "grid items-center gap-10 md:grid-cols-[1.2fr_1fr]" : ""}>
          <div className="rise">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h1 className="mb-3 text-forest" style={{ fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)" }}>
              {title}
            </h1>
            {lead && <div className="lead">{lead}</div>}
          </div>
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt={imageAlt} className="aspect-[4/3] w-full rounded-lg object-cover shadow-soft" />
          )}
        </div>
      </div>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  center = false,
  action,
  light = false,
}: {
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  center?: boolean;
  action?: ReactNode;
  light?: boolean;
}) {
  return (
    <div className={`mb-10 ${center ? "text-center" : ""} ${action ? "flex flex-wrap items-end justify-between gap-6" : ""}`}>
      <div className={center ? "mx-auto max-w-3xl" : ""}>
        {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
        <h2 className={`h2 ${light ? "!text-white" : ""}`}>{title}</h2>
        {lead && <div className={`lead mt-3 ${center ? "mx-auto" : ""} ${light ? "!text-white/80" : ""}`}>{lead}</div>}
      </div>
      {action}
    </div>
  );
}

/** "Register for a program" + "Ask us on WhatsApp", closing most pages. */
export function CtaStrip({ ask = "Ask us on WhatsApp", askText, registerHref = "/upcoming-program/", registerLabel = "Register for a program" }: {
  ask?: string;
  askText?: string;
  registerHref?: string;
  registerLabel?: string;
}) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-3.5">
      <Link href={registerHref} className="btn btn-leaf">
        {registerLabel} <ArrowRight size={18} />
      </Link>
      <a href={waLink(askText)} target="_blank" rel="noopener" className="btn btn-ghost">
        <WhatsappIcon /> {ask}
      </a>
    </div>
  );
}

export function FaqList({ items }: { items: [string, string][] }) {
  return (
    <div className="divide-y divide-line overflow-hidden rounded-lg bg-white shadow-soft">
      {items.map(([q, a]) => (
        <details key={q} className="group px-6 py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-head text-[1.05rem] font-bold text-ink [&::-webkit-details-marker]:hidden">
            {q}
            <ChevronDown className="shrink-0 text-forest transition group-open:rotate-180" size={20} />
          </summary>
          <p className="pb-5 text-muted">{a}</p>
        </details>
      ))}
    </div>
  );
}

/** Full-bleed photo band with a dark overlay. */
export function Band({ image, children }: { image: string; children: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-night py-28 text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-night/95 via-night/80 to-night/40" />
      <div className="wrap relative z-10 max-w-3xl [&_h2]:text-white">{children}</div>
    </section>
  );
}

export function Ticks({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-3">
      {items.map((t) => (
        <li key={t} className="relative pl-8">
          <span className="absolute left-0 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-leaf/15 text-[11px] font-bold text-forest">✓</span>
          {t}
        </li>
      ))}
    </ul>
  );
}
