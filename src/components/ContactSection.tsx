import { Mail, MapPin, Phone } from "lucide-react";
import { Eyebrow, Section } from "@/components/ui";
import EnquiryForm from "@/components/EnquiryForm";
import { WhatsappIcon } from "@/components/SocialIcons";
import { CONTACT } from "@/lib/site";

export default function ContactSection() {
  return (
    <Section id="contact">
      <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Eyebrow>Write to us</Eyebrow>
          <h2 className="h2 mb-4">Send an enquiry</h2>
          <p className="mb-6 text-muted">Plan your stay, ask about a program or a corporate session. We answer every message.</p>
          <ul className="grid gap-3">
            <li className="flex gap-2.5">
              <MapPin size={18} className="mt-1 shrink-0 text-forest" />
              <a href={CONTACT.addressMap} target="_blank" rel="noopener">
                {CONTACT.address}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Phone size={18} className="mt-1 shrink-0 text-forest" />
              <span>
                <a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a> / <a href={`tel:${CONTACT.tel2}`}>{CONTACT.phone2}</a>
              </span>
            </li>
            <li className="flex gap-2.5">
              <Mail size={18} className="mt-1 shrink-0 text-forest" />
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </li>
            <li className="flex gap-2.5">
              <WhatsappIcon className="mt-1 shrink-0 text-forest" />
              <a href={CONTACT.whatsapp} target="_blank" rel="noopener">
                WhatsApp us
              </a>
            </li>
          </ul>
        </div>
        <div className="rounded-lg bg-white p-7 shadow-soft">
          <EnquiryForm />
        </div>
      </div>
    </Section>
  );
}
