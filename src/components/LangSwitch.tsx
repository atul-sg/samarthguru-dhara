"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import { englishPath, hasHindi, langOf } from "@/i18n/config";

/** Opens this page in the other language; from an English-only page it opens the Hindi home page. */
export default function LangSwitch({ className = "" }: { className?: string }) {
  const pathname = usePathname() || "/";
  const path = englishPath(pathname);
  const toHindi = langOf(pathname) === "en";
  return (
    <Link
      href={toHindi ? (hasHindi(path) ? `/hi${path}` : "/hi/") : path}
      hrefLang={toHindi ? "hi" : "en"}
      lang={toHindi ? "hi" : "en"}
      data-no-localize="true"
      className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full border border-forest/30 px-3 font-head text-sm font-bold text-forest no-underline transition hover:bg-forest hover:text-white ${className}`}
    >
      <Languages size={16} className="hidden sm:block" aria-hidden /> {toHindi ? "हिंदी" : "English"}
    </Link>
  );
}
