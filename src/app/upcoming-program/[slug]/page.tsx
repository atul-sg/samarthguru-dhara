import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Clock, Lock, MapPin, User, Wallet } from "lucide-react";
import { Crumbs } from "@/components/ui";
import { Fee, ModePill } from "@/components/ProgramCard";
import { WhatsappIcon } from "@/components/SocialIcons";
import { getProgramByCode } from "@/lib/cal";
import { codeFromSlug, dateRange, daysBetween, todayIso } from "@/lib/format";
import { programImage } from "@/lib/program-images";
import { cleanHtml } from "@/lib/sanitize";
import { PHOTOS, waLink } from "@/lib/site";
import { SITE_URL, ldJson, snippet } from "@/lib/seo";
import { registerLink } from "@/lib/register";
import RegisterButton from "@/components/RegisterButton";
import { toRegisterProgram } from "@/lib/register";
import { AcharyaIcon, AcharyaName } from "@/components/AcharyaIcon";
import { languageAlternates } from "@/i18n/config";

export const revalidate = 900;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProgramByCode(codeFromSlug(slug));
  if (!data) return { title: "Program", robots: { index: false } };
  const p = data.program;
  // The longest form that stays under ~60 characters, so Google shows it whole.
  const when = dateRange(p.start_date, p.end_date);
  const where = p.mode === "Online" ? "Online" : p.venue;
  const title =
    [`${p.title}, ${when} · ${where} | Samarthguru Dhara`, `${p.title}, ${when} · ${where}`, `${p.title}, ${when}`].find((t) => t.length <= 60) ||
    p.title;
  const description = snippet(
    data.info?.description?.text ||
      data.info?.shortDescription ||
      `${p.title}, ${dateRange(p.start_date, p.end_date)}: a ${p.mode === "Online" ? "live online" : "residential"} meditation program of Samarthguru Dhara${p.mode === "Online" ? "" : ` at ${p.venue}`}. Dates, contribution and registration.`,
  );
  const url = `/upcoming-program/${p.slug}/`;
  const images = [{ url: programImage(p.title, p.program_id), alt: p.title }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, ...languageAlternates(url) },
    openGraph: { title, description, url, type: "website", siteName: "Samarthguru Dhara", locale: "en_IN", images },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}

export default async function ProgramPage({ params }: Props) {
  const { slug } = await params;
  const data = await getProgramByCode(codeFromSlug(slug));
  if (!data) notFound();
  const { program: p, info, otherDates } = data;
  const days = daysBetween(p.start_date, p.end_date);
  const prereqs = (info?.requiredPrograms || []).map((r) => (typeof r === "string" ? r : r.name || "")).filter(Boolean);
  const description = info?.description?.html ? cleanHtml(info.description.html) : "";
  const ask = waLink(`Namaste, I have a question about ${p.title} (${dateRange(p.start_date, p.end_date)}).`);
  const today = todayIso();
  const reg = registerLink(p);
  const amount = /(?:₹|rs\.?|inr)\s*([\d,]+)/i.exec(p.fee_text || "");
  const eventLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: p.title,
    description: (info?.description?.text || info?.shortDescription || `${p.title}, a ${p.mode.toLowerCase()} program of Samarthguru Dhara.`).slice(0, 500),
    startDate: p.start_date,
    endDate: p.end_date,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: p.mode === "Online" ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
    location:
      p.mode === "Online"
        ? { "@type": "VirtualLocation", url: p.booking_url || `${SITE_URL}/upcoming-program/${p.slug}/` }
        : { "@type": "Place", name: p.venue, address: p.venue_address || p.venue },
    image: [programImage(p.title, p.program_id)],
    url: `${SITE_URL}/upcoming-program/${p.slug}/`,
    organizer: { "@type": "Organization", name: "Samarthguru Dhara", url: SITE_URL },
    ...(p.lead_acharya ? { performer: { "@type": "Person", name: p.lead_acharya } } : {}),
    ...(p.booking_url
      ? {
          offers: {
            "@type": "Offer",
            url: p.booking_url,
            availability: "https://schema.org/InStock",
            ...(amount ? { price: amount[1].replace(/,/g, ""), priceCurrency: "INR" } : {}),
          },
        }
      : {}),
  };

  const facts = [
    { icon: CalendarDays, k: "Dates", v: `${dateRange(p.start_date, p.end_date)} · ${days} ${days === 1 ? "day" : "days"}` },
    { icon: MapPin, k: "Where", v: p.venue },
    { icon: User, k: "Lead acharya", v: p.lead_acharya ? <AcharyaName name={p.lead_acharya} photos={p.acharya_photos} /> : "To be announced" },
    { icon: Wallet, k: "Contribution", v: <Fee text={p.fee_text} /> },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(eventLd)} />
      <section className="section !pt-6">
        <div className="wrap">
          <Crumbs items={[{ label: "Programs", href: "/upcoming-program/" }, { label: p.title }]} />
          <div className="relative overflow-hidden rounded-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={programImage(p.title, p.program_id)} alt={p.title} className="h-[clamp(240px,40vw,420px)] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
              <div className="mb-3 flex flex-wrap gap-2">
                <ModePill mode={p.mode} started={p.start_date < today} />
                {info?.category?.name && <span className="pill !bg-white/90 !text-ink">{info.category.name}</span>}
              </div>
              <h1 className="!text-white" style={{ fontSize: "clamp(2rem, 4.4vw, 3.4rem)" }}>
                {p.title}
              </h1>
            </div>
          </div>

          <dl className="mt-6 grid gap-px overflow-hidden rounded-lg bg-line shadow-soft sm:grid-cols-2 lg:grid-cols-4">
            {facts.map(({ icon: Icon, k, v }) => (
              <div key={k} className="flex gap-3 bg-white p-5">
                <Icon size={22} className="mt-0.5 shrink-0 text-forest" />
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-muted">{k}</dt>
                  <dd className="font-head font-semibold">{v}</dd>
                </div>
              </div>
            ))}
          </dl>

          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_360px]">
            <div className="grid gap-10">
              <section>
                <h2 className="mb-4 text-2xl text-forest">About this program</h2>
                {description ? (
                  <div className="rich text-[1.05rem] text-muted" dangerouslySetInnerHTML={{ __html: description }} />
                ) : (
                  <p className="lead">{info?.shortDescription || p.title}</p>
                )}
              </section>
              {prereqs.length > 0 && (
                <section>
                  <h2 className="mb-4 text-2xl text-forest">Before you join</h2>
                  <p className="mb-3 text-muted">You need to have completed:</p>
                  <div className="flex flex-wrap gap-2">
                    {prereqs.map((q) => (
                      <span key={q} className="inline-flex items-center gap-1.5 rounded-full bg-leaf/10 px-3 py-1 text-sm font-semibold text-forest">
                        <Check size={14} /> {q}
                      </span>
                    ))}
                  </div>
                </section>
              )}
              {p.parts.length > 0 && (
                <section>
                  <h2 className="mb-4 text-2xl text-forest">Session times</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {p.parts.map((part) => (
                      <div key={part.label} className="rounded-lg border-l-4 border-sun bg-white p-5 shadow-soft">
                        <h3 className="text-lg">{part.label}</h3>
                        <p className="mb-2 text-sm text-muted">{dateRange(part.start_date, part.end_date)}</p>
                        <ul className="grid gap-1.5">
                          {part.sessions.map((s, i) => (
                            <li key={i} className="flex items-center gap-2 text-[0.95rem]">
                              <Clock size={15} className="text-forest" /> {s.time || "Time to be announced"}
                              {s.acharya && (
                                <span className="text-muted">
                                  · <AcharyaName name={s.acharya} photos={p.acharya_photos} size={20} />
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {p.acharyas.length > 1 && (
                <section>
                  <h2 className="mb-4 text-2xl text-forest">Acharyas</h2>
                  <div className="flex flex-wrap gap-2">
                    {p.acharyas.map((a, i) => (
                      <span
                        key={a}
                        className={`inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-semibold ${i === 0 ? "bg-forest text-white" : "bg-mist text-ink"}`}
                      >
                        <AcharyaIcon name={a} photo={p.acharya_photos[a]} size={26} />
                        {a}
                        {i === 0 && " · lead"}
                      </span>
                    ))}
                  </div>
                </section>
              )}
              {otherDates.length > 0 && (
                <section>
                  <h2 className="mb-4 text-2xl text-forest">Other dates</h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {otherDates.slice(0, 8).map((o) => (
                      <Link key={o.code} href={`/upcoming-program/${o.slug}/`} className="rounded-lg bg-white p-4 no-underline shadow-soft hover:ring-2 hover:ring-forest/20">
                        <b className="block font-head text-ink">{dateRange(o.start_date, o.end_date)}</b>
                        <small className="text-muted">
                          {o.mode} · {o.venue}
                        </small>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <aside className="rounded-lg bg-white p-6 shadow-soft lg:sticky lg:top-28">
              <h2 className="mb-1 text-lg">Register</h2>
              <p className="mb-4 font-head text-2xl">
                <Fee text={p.fee_text} />
              </p>
              <ul className="mb-5 grid gap-2 text-[0.95rem] text-muted">
                <li className="flex items-center gap-2">
                  <CalendarDays size={16} className="text-forest" /> {dateRange(p.start_date, p.end_date)}
                </li>
                <li className="flex items-center gap-2">
                  <MapPin size={16} className="text-forest" /> {p.venue}
                </li>
              </ul>
              <RegisterButton program={toRegisterProgram(p)} className="btn btn-leaf w-full">
                Register <ArrowUpRight size={18} />
              </RegisterButton>
              <a href={ask} target="_blank" rel="noopener" className="btn btn-ghost mt-3 w-full">
                <WhatsappIcon /> Ask a question
              </a>
              <p className="mt-4 flex items-center gap-1.5 text-xs text-muted">
                {reg.online ? (
                  <>
                    <Lock size={13} /> Registration is completed on Samarthguru Dhara&apos;s secure calendar.
                  </>
                ) : (
                  <>
                    Send your details and the ashram team will call to confirm your place
                    {p.venue_phone ? (
                      <>
                        {" "}(or call <a href={`tel:${p.venue_phone}`}>{p.venue_phone}</a>)
                      </>
                    ) : null}
                    .
                  </>
                )}
              </p>
            </aside>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-5 rounded-lg bg-cream p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTOS.portrait} alt="Samarthguru Siddharth Aulia" className="h-20 w-20 rounded-full bg-white/60 object-cover" />
            <div className="flex-1 basis-56">
              <b className="font-head text-lg">Samarthguru Siddharth Aulia</b>
              <p className="text-muted">Enlightened Master and Spiritual Scientist, Ph.D. (IIT-ISM Dhanbad)</p>
            </div>
            <Link href="/samarthguru-siddharth-aulia/" className="inline-flex items-center gap-1 font-head font-bold">
              His journey <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* phone register bar */}
      <div className="fixed inset-x-0 bottom-[58px] z-30 flex items-center justify-between gap-3 border-t border-line bg-white px-4 py-2.5 lg:hidden">
        <span className="text-sm">
          <Fee text={p.fee_text} />
        </span>
        <RegisterButton program={toRegisterProgram(p)} className="btn btn-leaf btn-sm">
          Register
        </RegisterButton>
      </div>
    </>
  );
}
