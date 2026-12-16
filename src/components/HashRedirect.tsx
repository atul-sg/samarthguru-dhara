"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Keeps old links like /#about-us or /#programs/chaitanya-yoga-rs-419 working. */
const MAP: Record<string, string> = {
  "about-us": "/about-us",
  samarthguru: "/samarthguru",
  "sahaj-yoga": "/sahaj-yoga",
  "sahaj-yoga-path": "/sahaj-yoga",
  "siddharth-dhyan-yoga": "/siddharth-dhyan-yoga",
  "siddharth-yogapeeth": "/siddharth-yogapeeth",
  programs: "/programs",
  "program-families": "/program-families",
  calendar: "/calendar",
  ashrams: "/ashrams",
  contact: "/ashrams",
  centres: "/centres",
  "dhyan-kendras": "/centres",
  wisdom: "/wisdom",
  books: "/books",
  gallery: "/gallery",
  faq: "/faq",
};

export default function HashRedirect() {
  const router = useRouter();
  useEffect(() => {
    if (window.location.pathname !== "/") return;
    const hash = decodeURIComponent(window.location.hash.replace(/^#\/?/, ""));
    if (!hash) return;
    const [head, ...rest] = hash.split("/");
    const base = MAP[head];
    if (base) router.replace(rest.length && (head === "programs" || head === "books") ? `${base}/${rest.join("/")}` : base);
  }, [router]);
  return null;
}
