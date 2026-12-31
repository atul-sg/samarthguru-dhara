/**
 * Spiritual Guide: one-to-one, one-hour Zoom consultations with the senior Acharyas whom
 * Samarthguru has chosen to guide seekers on his behalf. The guides, their free hours, the member
 * lookup and the bookings all live in the CRM (sg-crm). The browser never talks to the CRM
 * directly: these helpers run on the server and send the CRM key, so member details stay private.
 */
import "server-only";
import { noteLive } from "@/i18n/live";

export const CRM_BASE = (process.env.CRM_API_BASE || process.env.KENDRA_API_BASE || "https://crm.samarthgurudhara.org").replace(/\/$/, "");
/** The CRM's member-API credentials (MEMBER_API_AUTH_ID / MEMBER_API_TOKEN in sg-crm's crm-api.env), needed for the lookup and for bookings. */
const CRM_AUTH_ID = process.env.CRM_API_AUTH_ID || "";
const CRM_TOKEN = process.env.CRM_API_TOKEN || "";

export type Guide = {
  id: number;
  slug: string;
  name: string; // "Acharya Darshan"
  title: string; // short line under the name
  bio: string;
  photo: string;
  languages: string[];
  /** False until the guide is linked to a member and has free hours in the CRM. */
  bookable: boolean;
};

/** Shown if the CRM can't be reached, so the page never renders empty. Photos are placeholders until the real ones arrive. */
export const FALLBACK_GUIDES: Guide[] = [
  { id: 0, slug: "acharya-darshan", name: "Acharya Darshan", title: "Senior Acharya, Samarthguru Dhara", bio: "", photo: "/guides/placeholder.svg", languages: ["Hindi", "English"], bookable: false },
  { id: 0, slug: "acharya-amol", name: "Acharya Amol", title: "Senior Acharya, Samarthguru Dhara", bio: "", photo: "/guides/placeholder.svg", languages: ["Hindi", "English"], bookable: false },
  { id: 0, slug: "acharya-kuldeep", name: "Acharya Kuldeep", title: "Senior Acharya, Samarthguru Dhara", bio: "", photo: "/guides/placeholder.svg", languages: ["Hindi", "English"], bookable: false },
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
  bookable?: boolean;
};

export async function getGuides(): Promise<Guide[]> {
  try {
    const res = await fetch(`${CRM_BASE}/api/v1/spiritual-guides`, { headers: { Accept: "application/json" }, next: { revalidate: 600 } });
    if (!res.ok) throw new Error(String(res.status));
    const json = (await res.json()) as { data?: RawGuide[] } | RawGuide[];
    const list = Array.isArray(json) ? json : json.data || [];
    if (!list.length) return FALLBACK_GUIDES;
    noteLive("text", list.flatMap((g) => [g.title, g.bio, ...(g.languages || [])]));
    noteLive("name", [...list.map((g) => g.name), guideNames(list)]);
    return list.map((g) => ({
      id: g.id,
      slug: g.slug || String(g.id),
      name: g.name,
      title: g.title || "Senior Acharya, Samarthguru Dhara",
      bio: g.bio || "",
      photo: g.photoUrl ? (g.photoUrl.startsWith("http") ? g.photoUrl : CRM_BASE + g.photoUrl) : "/guides/placeholder.svg",
      languages: g.languages?.length ? g.languages : ["Hindi", "English"],
      bookable: g.bookable !== false,
    }));
  } catch {
    return FALLBACK_GUIDES;
  }
}

/** "Acharya Darshan, Amol and Kuldeep" */
export const guideNames = (guides: { name: string }[]) =>
  `Acharya ${guides.map((g) => g.name.replace(/^Acharya\s+/, "")).join(", ").replace(/, ([^,]*)$/, " and $1")}`;

/** Calls the CRM with the server key. Returns the JSON body and status; never throws on HTTP errors. */
export async function crm(path: string, init: { method?: string; body?: unknown; timeout?: number } = {}) {
  try {
    const res = await fetch(CRM_BASE + path, {
      method: init.method || "GET",
      headers: { Accept: "application/json", "Content-Type": "application/json", "X-Auth-Id": CRM_AUTH_ID, Authorization: `Bearer ${CRM_TOKEN}` },
      body: init.body ? JSON.stringify(init.body) : undefined,
      signal: init.timeout ? AbortSignal.timeout(init.timeout) : undefined,
      cache: "no-store",
    });
    const json = await res.json().catch(() => ({}));
    return { status: res.status, ok: res.ok, json: json as Record<string, unknown> };
  } catch {
    return { status: 502, ok: false, json: { error: "The booking service can't be reached right now. Please try again shortly, or message us on WhatsApp." } };
  }
}

/** Questions shown on the Spiritual Guide pages. */
export const GUIDE_FAQ: [string, string][] = [
  [
    "Who is a consultation for?",
    "For seekers who find it hard to understand or practise what they learnt in a program they have attended, and for those who simply want an Acharya to look at how their practice is going.",
  ],
  [
    "How does the session happen?",
    "It is a one-hour, one-to-one session on Zoom. You offer the contribution online when you book (cards, UPI and net banking), and the team sends the Zoom link to your registered mobile and email.",
  ],
  [
    "What is the contribution?",
    `₹${FEES.new.INR.toLocaleString("en-IN")} or $${FEES.new.USD} for your first consultation, and ₹${FEES.followup.INR.toLocaleString("en-IN")} or $${FEES.followup.USD} for each follow-up.`,
  ],
  [
    "I don't know my diary number.",
    "Use the mobile number you registered with. If we can't find you, you can still book by typing your name, email and mobile.",
  ],
];

/** What seekers wrote after a consultation (sent by the owner; kept word for word). */
export const GUIDE_TESTIMONIALS: { name: string; place: string; highlight: string; text: string[] }[] = [
  {
    name: "Maa Gurinder Kaur",
    place: "Canada",
    highlight: "More than a blessing… within a day of practicing the technique, I felt very less resistance during dhyan.",
    text: [
      "I am grateful for the private spiritual guidance I received, it is more than a blessing, gave me positivity and clarity regarding multiple doubts I had in my sadhna path. I sincerely appreciate the time, kindness and guidance provided by acharyaji, it will help me in positive transformation in my spiritual journey. Acharyaji within a day of practicing the technique given by you, I felt very less resistance during dhyan. I am genuinely thankful for invaluable guidance I received.",
      "I am going to continuously receive this blessing hopefully every week, it will help me from distracting from the spiritual path. 🙏🙏🙏🙏🙏",
    ],
  },
];
