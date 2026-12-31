"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Menu, X, Phone, Mail } from "lucide-react";
import { CONTACT, LOGO, MEMBER_LOGIN_URL, NAV, SITE_NAME } from "@/lib/site";
import { SocialLinks } from "./SocialIcons";
import LangSwitch from "./LangSwitch";
import ThemeSwitch from "./ThemeSwitch";
import { useLocalize } from "@/i18n/client";
import { englishPath } from "@/i18n/config";

function Logo() {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2 no-underline sm:shrink-0 sm:gap-3" aria-label={`${SITE_NAME} home`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LOGO} alt="" className="h-11 w-11 shrink-0 object-contain dark:rounded-full dark:bg-light dark:p-0.5" />
      <span className="leading-tight">
        <span className="block font-head text-[1.15rem] font-bold text-forest max-[399px]:text-base">{SITE_NAME}</span>
        <small className="serif block text-[0.9rem] text-ink/80 max-[349px]:hidden">scientific spirituality</small>
      </span>
    </Link>
  );
}

export default function Header() {
  const L = useLocalize();
  const pathname = usePathname();
  const path = englishPath(pathname || "/");
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href.split("#")[0]));

  return L(
    <>
      <header
        className={`sticky top-0 z-50 bg-white transition ${solid ? "bg-white/95 shadow-[0_6px_24px_rgba(33,33,33,.10)] backdrop-blur" : ""}`}
      >
        <div className="wrap flex h-[70px] items-center justify-between gap-2 sm:gap-6 lg:h-[84px] xl:gap-4">
          <Logo />
          <nav className="hidden items-center gap-3 xl:flex" aria-label="Main">
            {NAV.map((item) =>
              item.children ? (
                <div key={item.label} className="group relative">
                  <Link
                    href={item.href}
                    className={`nav-link inline-flex items-center gap-1 ${isActive(item.href) ? "active" : ""}`}
                  >
                    {item.label} <ChevronDown size={14} className="transition group-hover:rotate-180" />
                  </Link>
                  <div className="invisible absolute left-1/2 top-full z-10 min-w-[230px] -translate-x-1/2 translate-y-2 rounded-lg bg-white p-2 opacity-0 shadow-soft transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    {item.children.map((c) =>
                      c.children ? (
                        <div key={c.label} className="group/sub relative">
                          <Link
                            href={c.href}
                            className="flex items-center justify-between gap-3 rounded-sm px-3.5 py-2.5 font-head text-[15px] font-medium text-forest no-underline hover:bg-cream-soft"
                          >
                            {c.label} <ChevronRight size={14} />
                          </Link>
                          <div className="invisible absolute left-full top-0 z-10 min-w-[220px] rounded-lg bg-white p-2 opacity-0 shadow-soft transition group-focus-within/sub:visible group-focus-within/sub:opacity-100 group-hover/sub:visible group-hover/sub:opacity-100">
                            {c.children.map((g) => (
                              <Link
                                key={g.href}
                                href={g.href}
                                className="block rounded-sm px-3.5 py-2.5 font-head text-[15px] font-medium text-forest no-underline hover:bg-cream-soft"
                              >
                                {g.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <Link
                          key={c.href}
                          href={c.href}
                          className="block rounded-sm px-3.5 py-2.5 font-head text-[15px] font-medium text-forest no-underline hover:bg-cream-soft"
                        >
                          {c.label}
                        </Link>
                      ),
                    )}
                  </div>
                </div>
              ) : (
                <Link key={item.label} href={item.href} className={`nav-link ${isActive(item.href) ? "active" : ""}`}>
                  {item.label}
                </Link>
              ),
            )}
          </nav>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3 xl:gap-2">
            <LangSwitch />
            <ThemeSwitch className="hidden sm:grid" />
            <a href={MEMBER_LOGIN_URL} className="btn btn-sun hidden whitespace-nowrap !px-4 sm:inline-flex">
              Member login
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-11 w-11 place-items-center rounded-full bg-leaf text-white transition hover:bg-leaf-dark xl:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* phone menu */}
      <div
        className={`fixed inset-0 z-[60] flex flex-col bg-white transition duration-300 ${open ? "visible opacity-100" : "invisible opacity-0"}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="wrap flex h-[70px] items-center justify-between">
          <Logo />
          <div className="flex shrink-0 items-center gap-3">
            <ThemeSwitch className="grid sm:hidden" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid h-11 w-11 place-items-center rounded-full bg-mist text-ink"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        <nav className="wrap flex-1 overflow-y-auto py-4">
          {NAV.map((item) => (
            <div key={item.label}>
              <Link
                href={item.href}
                className={`flex items-center justify-between border-b border-line py-3.5 font-head text-lg font-semibold no-underline ${
                  isActive(item.href) ? "text-leaf-dark" : "text-forest"
                }`}
              >
                {item.label}
              </Link>
              {item.children
                ?.filter((c) => c.href !== item.href)
                .map((c) =>
                  c.children ? (
                    <div key={c.label}>
                      <span className="block border-b border-line py-2.5 pl-5 font-head text-[15px] text-muted">{c.label}</span>
                      {c.children.map((g) => (
                        <Link key={g.href} href={g.href} className="block border-b border-line py-2.5 pl-10 font-head text-[15px] text-muted no-underline">
                          {g.label}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <Link key={c.href} href={c.href} className="block border-b border-line py-2.5 pl-5 font-head text-[15px] text-muted no-underline">
                      {c.label}
                    </Link>
                  ),
                )}
            </div>
          ))}
        </nav>
        <div className="wrap grid gap-3 border-t border-line py-5">
          <a href={MEMBER_LOGIN_URL} className="btn btn-sun w-full">
            Member login
          </a>
          <div className="flex flex-wrap justify-center gap-5 text-sm">
            <a href={`tel:${CONTACT.tel}`} className="inline-flex items-center gap-1.5">
              <Phone size={16} /> {CONTACT.phone}
            </a>
            <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-1.5">
              <Mail size={16} /> {CONTACT.email}
            </a>
          </div>
          <SocialLinks only={["Facebook", "Instagram", "X", "YouTube"]} size={36} className="justify-center" />
        </div>
      </div>
    </>
  );
}
