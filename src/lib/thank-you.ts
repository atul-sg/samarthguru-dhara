import "server-only";
import { promises as fs } from "fs";
import path from "path";

/**
 * Thank-you pages whose message and WhatsApp group link are set on /admin/thank-you-pages/.
 * Settings live in a JSON file in DATA_DIR (a Docker volume in production), so they survive
 * redeploys and need no rebuild.
 */
export type ThankYouPage = { slug: string; label: string; message: string; whatsapp: string };

const DEFAULT_MESSAGE = "Thank you for showing interest in the 3-Day Siddharth Dhyan Yoga at Samarthguru Dham, Murthal.";
const DEFAULT_WHATSAPP = "https://chat.whatsapp.com/Iemgx4RJgMuH13e6LDpZkJ";

export const THANK_YOU_PAGES: { slug: string; label: string }[] = [
  { slug: "thank-you-siddharth-dhyan-yoga", label: "Siddharth Dhyan Yoga (3-day)" },
  { slug: "thanks-pg-1", label: "Thank-you page 1" },
  { slug: "thanks-pg-2", label: "Thank-you page 2" },
  { slug: "thanks-pg-3", label: "Thank-you page 3" },
];

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "thank-you-pages.json");

type Stored = Record<string, { message?: string; whatsapp?: string }>;

async function readStored(): Promise<Stored> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Stored;
  } catch {
    return {};
  }
}

export async function getThankYouPages(): Promise<ThankYouPage[]> {
  const stored = await readStored();
  return THANK_YOU_PAGES.map(({ slug, label }) => ({
    slug,
    label,
    message: stored[slug]?.message?.trim() || DEFAULT_MESSAGE,
    whatsapp: stored[slug]?.whatsapp?.trim() || DEFAULT_WHATSAPP,
  }));
}

export async function getThankYouPage(slug: string): Promise<ThankYouPage> {
  const page = (await getThankYouPages()).find((p) => p.slug === slug);
  if (!page) throw new Error(`Unknown thank-you page ${slug}`);
  return page;
}

/** A WhatsApp link the button may point to: https on whatsapp.com / wa.me only. */
export function validWhatsapp(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /(^|\.)(whatsapp\.com|wa\.me)$/.test(u.hostname);
  } catch {
    return false;
  }
}

export async function saveThankYouPages(pages: { slug: string; message: string; whatsapp: string }[]): Promise<void> {
  const stored: Stored = {};
  for (const p of pages) if (THANK_YOU_PAGES.some((t) => t.slug === p.slug)) stored[p.slug] = { message: p.message, whatsapp: p.whatsapp };
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(stored, null, 2));
  await fs.rename(tmp, FILE);
}
