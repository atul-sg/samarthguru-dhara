import { MEMBER_LOGIN_URL } from "@/lib/site";

/**
 * Samarthguru's video discourses: the videos of his YouTube channel as the members' app lists them (owner, 2026-12-28),
 * with the app's topics and search. The app leaves out Shorts and talks by the Acharyas. `copy` = the app keeps the
 * video in our own storage (Cloudflare R2), so it plays without YouTube's ads.
 */
export const MEMBER_APP = (process.env.MEMBER_APP_BASE || MEMBER_LOGIN_URL).replace(/\/$/, "");
const REVALIDATE = 900;

export type Discourse = { id: string; title: string; publishedAt: string; views: number; copy: boolean };
export type DiscourseCategory = { id: string; label: string; topics: { id: string; label: string; count: number }[] };
export type Discourses = { total: number; videos: Discourse[]; categories: DiscourseCategory[] };

export const PAGE_SIZE = 24;
/** What a visitor may ask for; the app checks the values. */
export const DISCOURSE_PARAMS = ["list", "lang", "group", "topic", "q", "offset"] as const;

/** Many titles stand between bars on YouTube: "|| … ||". */
const bare = (title: string) => title.replace(/^[\s|]+|[\s|]+$/g, "") || title;

type Asked = Partial<Record<(typeof DISCOURSE_PARAMS)[number], string>>;

/** What a visitor's address asks for. */
export const discoursesAsked = (url: string): Asked => {
  const asked = new URL(url).searchParams;
  return Object.fromEntries(DISCOURSE_PARAMS.map((name) => [name, asked.get(name)?.trim() ?? ""]));
};

function appUrl(path: string, params: Asked) {
  const url = new URL(`${MEMBER_APP}/api/website/videos${path}`);
  for (const name of DISCOURSE_PARAMS) if (params[name]) url.searchParams.set(name, params[name].slice(0, 80));
  return url;
}

/** Titles to pick from while someone types, of the videos the same search would find; none when the app does not answer. */
export async function getSuggestions(params: Asked): Promise<string[]> {
  if (!params.q) return [];
  try {
    const res = await fetch(appUrl("/suggest", params), { headers: { Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(5_000) });
    const { list } = res.ok ? ((await res.json()) as { list: string[] }) : { list: [] };
    return [...new Set(list.map(bare))];
  } catch {
    return [];
  }
}

/** Null when the members' app does not answer. A search is always asked anew; the lists are kept for 15 minutes. */
export async function getDiscourses(params: Asked = {}): Promise<Discourses | null> {
  const url = appUrl("", params);
  url.searchParams.set("limit", String(PAGE_SIZE));
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
      ...(params.q ? { cache: "no-store" as const } : { next: { revalidate: REVALIDATE } }),
    });
    if (!res.ok) throw new Error(`it answered ${res.status}`);
    const found = (await res.json()) as Discourses;
    return { ...found, videos: found.videos.map((v) => ({ ...v, title: bare(v.title) })) };
  } catch (e) {
    console.error("[discourses] the members' app could not be read:", e instanceof Error ? e.message : e);
    return null;
  }
}
