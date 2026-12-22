"use client";

import Link from "next/link";
import { CalendarDays, Phone } from "lucide-react";
import { CONTACT } from "@/lib/site";
import { WhatsappIcon } from "./SocialIcons";
import { useLocalize } from "@/i18n/client";

/** Sticky call / WhatsApp / register bar on phones. */
export default function BottomBar() {
  const L = useLocalize();
  const item = "flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-head font-semibold no-underline";
  return L(
    <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-white shadow-[0_-6px_20px_rgba(0,0,0,.08)] lg:hidden" aria-label="Quick actions">
      <a href={`tel:${CONTACT.tel}`} className={`${item} text-forest`}>
        <Phone size={20} /> Call
      </a>
      <a href={CONTACT.whatsapp} target="_blank" rel="noopener" className={`${item} text-forest`}>
        <WhatsappIcon width={20} height={20} /> WhatsApp
      </a>
      <Link href="/upcoming-program/" className={`${item} bg-sun text-ink`}>
        <CalendarDays size={20} /> Register
      </Link>
    </nav>
  );
}
