import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { CONTACT, FOOTER_LINKS, LOGO, SITE_NAME, SOCIALS } from "@/lib/site";
import { SOCIAL_ICON } from "./SocialIcons";
import NewsletterForm from "./NewsletterForm";

export default function Footer({ kendras = 244 }: { kendras?: number }) {
  return (
    <footer className="relative bg-night pt-20 text-white/80 [&_a]:text-white/85 [&_a:hover]:text-sun">
      <div className="wrap grid gap-12 pb-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Link href="/" className="mb-5 flex items-center gap-3 no-underline">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="" className="h-12 w-12 rounded-full bg-white object-contain p-1" />
            <span className="font-head text-xl font-bold text-white">{SITE_NAME}</span>
          </Link>
          <p className="serif mb-3 text-xl text-sun">Scientific spirituality for a calmer mind.</p>
          <p className="text-[0.95rem]">
            Founded by Samarthguru Siddharth Aulia, Samarthguru Dhara (formerly Oshodhara) brings Scientific Spirituality to 70,000+
            seekers in {kendras} Dhyan Kendras across 6 countries and three residential ashrams: Murthal, Karma and Madhopur.
          </p>
        </div>
        {Object.entries(FOOTER_LINKS).map(([title, links]) => (
          <div key={title}>
            <h3 className="mb-4 text-lg !text-white">{title}</h3>
            <ul className="grid gap-2 text-[0.95rem]">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="no-underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="grid content-start gap-6">
          <div>
            <h3 className="mb-4 text-lg !text-white">Contact</h3>
            <ul className="grid gap-3 text-[0.95rem]">
              <li className="flex gap-2.5">
                <MapPin size={18} className="mt-1 shrink-0 text-sun" />
                <a href={CONTACT.addressMap} target="_blank" rel="noopener" className="no-underline">
                  {CONTACT.address}
                </a>
              </li>
              <li className="flex gap-2.5">
                <Phone size={18} className="mt-1 shrink-0 text-sun" />
                <span>
                  <a href={`tel:${CONTACT.tel}`} className="no-underline">
                    {CONTACT.phone}
                  </a>{" "}
                  /{" "}
                  <a href={`tel:${CONTACT.tel2}`} className="no-underline">
                    {CONTACT.phone2}
                  </a>
                </span>
              </li>
              <li className="flex gap-2.5">
                <Mail size={18} className="mt-1 shrink-0 text-sun" />
                <a href={`mailto:${CONTACT.email}`} className="no-underline">
                  {CONTACT.email}
                </a>
              </li>
            </ul>
            <Link href="/ashrams" className="mt-3 inline-block font-head font-semibold !text-sun">
              Our ashrams →
            </Link>
          </div>
          <div>
            <h3 className="mb-2 text-lg !text-white">Newsletter</h3>
            <p className="mb-3 text-[0.92rem]">Satsang notes, meditation guidance and program news, now and then in your inbox.</p>
            <NewsletterForm />
          </div>
          <div>
            <h3 className="mb-3 text-lg !text-white">Follow</h3>
            <div className="flex gap-2.5">
              {SOCIALS.map((s) => {
                const Icon = SOCIAL_ICON[s.name];
                return (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noopener"
                    aria-label={s.name}
                    className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-sun hover:!text-ink"
                  >
                    <Icon />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 pb-24 lg:pb-0">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-5 text-sm">
          <p>© {new Date().getFullYear()} Samarthguru Dhara. All rights reserved.</p>
          <div className="flex flex-wrap gap-5">
            <a href="https://samarthgurudhara.org/privacy-policy/" target="_blank" rel="noopener">
              Privacy Policy
            </a>
            <a href="https://samarthgurudhara.org/terms-conditions/" target="_blank" rel="noopener">
              Terms &amp; Conditions
            </a>
          </div>
          <p className="serif text-base text-sun">Gyan · Bhakti · Karma · Sahaj Yoga</p>
        </div>
      </div>
    </footer>
  );
}
