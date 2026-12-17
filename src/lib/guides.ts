/**
 * Spiritual Guide: one-to-one, one-hour Zoom consultations with the senior Acharyas whom
 * Samarthguru has chosen to guide seekers on his behalf. The guides, their free hours, the member
 * lookup and the bookings all live in the CRM (sg-crm). The browser never talks to the CRM
 * directly: these helpers run on the server and send the CRM key, so member details stay private.
 */
import "server-only";

export const CRM_BASE = (process.env.CRM_API_BASE || process.env.KENDRA_API_BASE || "https://crm.samarthgurudhara.org").replace(/\/$/, "");
/** Key the CRM expects in X-Api-Key for the member lookup and for bookings. */
const CRM_KEY = process.env.CRM_API_KEY || "";

export type Guide = {
  id: number;
  slug: string;
  name: string; // "Acharya Darshan"
  title: string; // short line under the name
  bio: string;
  photo: string;
  languages: string[];
};

/** Shown if the CRM can't be reached, so the page never renders empty. Photos are placeholders until the real ones arrive. */
export const FALLBACK_GUIDES: Guide[] = [
  { id: 0, slug: "acharya-darshan", name: "Acharya Darshan", title: "Senior Acharya, Samarthguru Dhara", bio: "", photo: "/guides/placeholder.svg", languages: ["Hindi", "English"] },
  { id: 0, slug: "acharya-amol", name: "Acharya Amol", title: "Senior Acharya, Samarthguru Dhara", bio: "", photo: "/guides/placeholder.svg", languages: ["Hindi", "English"] },
  { id: 0, slug: "acharya-kuldeep", name: "Acharya Kuldeep", title: "Senior Acharya, Samarthguru Dhara", bio: "", photo: "/guides/placeholder.svg", languages: ["Hindi", "English"] },
];

/** Contribution per one-hour session. "New" is a seeker's first consultation; every later one is a follow-up. */
export const FEES = {
  new: { INR: 2000, USD: 20 },
  followup: { INR: 1000, USD: 10 },
} as const;

type RawGuide = {
  id: number;
  slug?: string;
  name: string;
  title?: string;
  bio?: string;
  photoUrl?: string | null;
  languages?: string[];
};

export async function getGuides(): Promise<Guide[]> {
  try {
    const res = await fetch(`${CRM_BASE}/api/v1/spiritual-guides`, { headers: { Accept: "application/json" }, next: { revalidate: 600 } });
    if (!res.ok) throw new Error(String(res.status));
    const json = (await res.json()) as { data?: RawGuide[] } | RawGuide[];
    const list = Array.isArray(json) ? json : json.data || [];
    if (!list.length) return FALLBACK_GUIDES;
    return list.map((g) => ({
      id: g.id,
      slug: g.slug || String(g.id),
      name: g.name,
      title: g.title || "Senior Acharya, Samarthguru Dhara",
      bio: g.bio || "",
      photo: g.photoUrl ? (g.photoUrl.startsWith("http") ? g.photoUrl : CRM_BASE + g.photoUrl) : "/guides/placeholder.svg",
      languages: g.languages?.length ? g.languages : ["Hindi", "English"],
    }));
  } catch {
    return FALLBACK_GUIDES;
  }
}

/** Calls the CRM with the server key. Returns the JSON body and status; never throws on HTTP errors. */
export async function crm(path: string, init: { method?: string; body?: unknown } = {}) {
  try {
    const res = await fetch(CRM_BASE + path, {
      method: init.method || "GET",
      headers: { Accept: "application/json", "Content-Type": "application/json", ...(CRM_KEY ? { "X-Api-Key": CRM_KEY } : {}) },
      body: init.body ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
    });
    const json = await res.json().catch(() => ({}));
    return { status: res.status, ok: res.ok, json: json as Record<string, unknown> };
  } catch {
    return { status: 502, ok: false, json: { error: "The booking service can't be reached right now. Please try again shortly, or message us on WhatsApp." } };
  }
}
