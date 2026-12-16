"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Keeps old links like /#about-us or /#programs/chaitanya-yoga-rs-419 working. */
const MAP: Record<string, string> = {
  "about-us": "/about-us/",
  samarthguru: "/samarthguru-siddharth-aulia/",
  "sahaj-yoga": "/samarthguru-sahaj-yoga/",
  "sahaj-yoga-path": "/samarthguru-sahaj-yoga/",
  "siddharth-dhyan-yoga": "/siddharth-dhyan-yoga/",
  "siddharth-yogapeeth": "/siddharth-yogapeeth/",
  programs: "/upcoming-program/",
  "program-families": "/program-families/",
  calendar: "/calendar/",
  ashrams: "/ashrams/",
  contact: "/contact/",
  centres: "/centres/",
  "dhyan-kendras": "/centres/",
  wisdom: "/wisdom/",
  books: "/books-catalog/",
  gallery: "/gallery/",
  faq: "/frequently-asked-questions/",
};

export default function HashRedirect() {
  const router = useRouter();
  useEffect(() => {
    if (window.location.pathname !== "/") return;
    const hash = decodeURIComponent(window.location.hash.replace(/^#\/?/, ""));
    if (!hash) return;
    const [head, ...rest] = hash.split("/");
    const base = MAP[head];
    if (base) router.replace(rest.length && (head === "programs" || head === "books") ? `${base}${rest.join("/")}/` : base);
  }, [router]);
  return null;
}
