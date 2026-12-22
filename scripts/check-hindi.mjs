/**
 * Lists the English still showing on the Hindi pages, so its translation can be added to
 * src/i18n/hi/ui.json (texts of "use client" components, menu, footer) or content.json (the rest).
 * Usage: start the site, then `npm run i18n:check -- http://localhost:3000`
 */
import { readFileSync } from "node:fs";

const base = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const config = readFileSync(new URL("../src/i18n/config.ts", import.meta.url), "utf8");
const pages = [...config.matchAll(/^ {2}"(\/[^"]*)",$/gm)].map((m) => m[1]);

// Names, addresses and codes that stay in Latin letters on purpose.
const KEEP = /^(?:[\w.+-]+@[\w.-]+|(?:https?:\/\/)?[\w-]+(?:\.[\w-]+)+\/?|[^a-z]*|WhatsApp|English|YouTube|Facebook|Instagram)$/;
const decode = (s) => s.replace(/&#x27;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&nbsp;/g, " ");

const found = new Map();
await Promise.all(
  pages.map(async (page) => {
    const res = await fetch(`${base}/hi${page}`);
    if (!res.ok) throw new Error(`/hi${page} answered ${res.status}`);
    const html = (await res.text()).replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "").replace(/<!--[\s\S]*?-->/g, "");
    const texts = [
      ...[...html.matchAll(/>([^<]+)</g)].map((m) => m[1]),
      ...[...html.matchAll(/ (?:alt|title|placeholder|aria-label|content)="([^"]+)"/g)].map((m) => m[1]),
    ];
    for (const raw of texts) {
      const text = decode(raw).replace(/\s+/g, " ").trim();
      if (!/[A-Za-z]{2}/.test(text) || /[\u0900-\u097F]/.test(text) || KEEP.test(text)) continue;
      found.set(text, (found.get(text) ?? new Set()).add(page));
    }
  }),
);
for (const [text, where] of [...found].sort()) console.log(`${where.size > 3 ? `${where.size} pages` : [...where].join(" ")}\t${text}`);
console.log(`\n${found.size} English texts on ${pages.length} Hindi pages.`);
