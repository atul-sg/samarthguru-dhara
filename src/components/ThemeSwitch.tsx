"use client";

import { Moon, Sun } from "lucide-react";
import { useLocalize } from "@/i18n/client";

/** Turns the night colours on or off by hand; src/lib/theme.ts does it by the clock. */
export default function ThemeSwitch({ className = "" }: { className?: string }) {
  const L = useLocalize();
  return (
    <button
      type="button"
      onClick={() => window.toggleTheme?.()}
      aria-label={L("Switch between light and dark")}
      title={L("Switch between light and dark")}
      className={`size-[38px] shrink-0 cursor-pointer place-items-center rounded-full border border-forest/30 text-forest transition hover:bg-forest hover:text-white ${className}`}
    >
      <Moon size={17} className="dark:hidden" aria-hidden />
      <Sun size={17} className="hidden dark:block" aria-hidden />
    </button>
  );
}
