/**
 * The latest post on Samarthguru's X account (@SiddharthAulia), for the home page.
 *
 * X's public embed feed (the one its "embed timeline" widget reads) lists the account's recent
 * posts without a login or API key, but long posts come cut at 280 characters, so the full text
 * is read from FixTweet's public API.
 *
 * X is asked once an hour (X_REFRESH_SECONDS), whatever the page's own refresh time. If X can't be
 * read (its feed rate-limits busy servers), the last post read stays on the card; if it has never
 * been read since the server started, the card shows the snapshot below.
 */
import { unstable_cache } from "next/cache";

export const X_HANDLE = "SiddharthAulia";
export const X_PROFILE = `https://x.com/${X_HANDLE}`;

export type XPost = {
  id: string;
  url: string;
  /** ISO time */
  date: string;
  text: string;
  image?: { url: string; width: number; height: number };
};

/** Shown when X can't be reached (latest post as of 2026-12-21). */
export const X_POST_SNAPSHOT: XPost = {
  id: "2129852239997227157",
  url: `${X_PROFILE}/status/2129852239997227157`,
  date: "2026-12-07T08:15:19.000Z",
  text: [
    "विश्व आत्म क्रांति अभियान (Global Spiritual Revolution Mission):",
    "विश्व में फैले नकारात्मक सोच को देखते हुए समर्थगुरु धारा और भारतीय योग एवं प्रबंधन संस्थान ने मिलकर विश्व आत्म क्रांति अभियान ( Global Spiritual Revolution Mission-GSRM) अभियान शुरू किया है। इसके अंतर्गत 4 कार्यक्रम आयोजित किए जा रहे हैंः",
    "1. सहज योगः सहज योग के 70 कार्यक्रम पिछले कई वर्षों से चलाए जा रहे हैं, जिनके माध्यम से साधक आत्मज्ञान और ब्रह्म ज्ञान प्राप्त कर रहे हैं।",
    "2. मेंटल हेल्थ मैनेजमेंटः यह भारत एवं विश्व के महाविद्यालयों एवं विश्वविद्यालयों में चलाया जा रहा है ताकि हमारे युवा शिकायत भाव से मुक्त होकर अहोभाव की यात्रा पर चल सकें।",
    "3. स्ट्रेस मैनेजमेंटः यह कार्यक्रम कॉर्पोरेट और सरकारी विभागों के अधिकारियों एवं कर्मचारियों के लिए चलाया जा रहा है, ताकि वे तनाव मुक्त होकर राष्ट्र सेवा कर सकें।",
    "4. प्रज्ञाचार्यः यह कार्यक्रम विद्यालयों के शिक्षकों के लिए चलाया जा रहा है, ताकि उनकी प्रज्ञा जग सके और वे नई पीढ़ी का सही मार्गदर्शन कर सकें।",
    "📞 9671400196",
  ].join("\n"),
  image: { url: "https://pbs.twimg.com/media/HY7BUdla4AAjkI8.jpg", width: 1199, height: 1312 },
};

/** How often X is asked for a newer post. */
export const X_REFRESH_SECONDS = 3600;
const TIMEOUT = 6000;

type RawTweet = {
  id_str: string;
  created_at: string;
  full_text?: string;
  text?: string;
  in_reply_to_status_id_str?: string | null;
  retweeted_status?: unknown;
  user?: { screen_name?: string };
  entities?: { urls?: { url: string; expanded_url: string }[] };
  extended_entities?: { media?: { type: string; media_url_https: string; original_info?: { width: number; height: number } }[] };
};

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|#39);/g, (m) => ENTITIES[m] ?? m);

/** Swap t.co links for the real ones and drop the trailing picture link. */
function cleanText(t: RawTweet, text: string) {
  let s = decode(text);
  for (const u of t.entities?.urls ?? []) s = s.split(u.url).join(u.expanded_url);
  return s.replace(/\s*https:\/\/t\.co\/\w+\s*$/, "").trim();
}

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT), cache: "no-store" });
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

/** The newest own post, or an error if X's feed can't be read (so the last good post is kept). */
async function latestFromTimeline(): Promise<RawTweet> {
  const r = await fetch(`https://syndication.twitter.com/srv/timeline-profile/screen-name/${X_HANDLE}`, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; SamarthguruDhara/1.0)" },
    signal: AbortSignal.timeout(TIMEOUT),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`X feed answered ${r.status}`);
  const html = await r.text();
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) throw new Error("X feed had no posts");
  const entries: { content?: { tweet?: RawTweet } }[] = JSON.parse(m[1])?.props?.pageProps?.timeline?.entries ?? [];
  // The feed puts popular posts first, so sort by time; skip reposts and replies.
  const own = entries
    .map((e) => e.content?.tweet)
    .filter((t): t is RawTweet => !!t?.id_str && !t.retweeted_status && !t.in_reply_to_status_id_str)
    .filter((t) => (t.user?.screen_name ?? X_HANDLE).toLowerCase() === X_HANDLE.toLowerCase());
  own.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  if (!own[0]) throw new Error("X feed had no own posts");
  return own[0];
}

async function readLatest(): Promise<XPost> {
  const t = await latestFromTimeline();
  if (t.id_str === X_POST_SNAPSHOT.id) return X_POST_SNAPSHOT;

  // Full text of long posts.
  const fx = await getJson<{ tweet?: { text?: string } }>(`https://api.fxtwitter.com/${X_HANDLE}/status/${t.id_str}`);
  const text = fx?.tweet?.text?.trim() || cleanText(t, t.full_text ?? t.text ?? "");

  const photo = t.extended_entities?.media?.find((m) => m.type === "photo") ?? t.extended_entities?.media?.[0];
  return {
    id: t.id_str,
    url: `${X_PROFILE}/status/${t.id_str}`,
    date: new Date(Date.parse(t.created_at)).toISOString(),
    text,
    image: photo
      ? { url: photo.media_url_https, width: photo.original_info?.width ?? 1, height: photo.original_info?.height ?? 1 }
      : undefined,
  };
}

// Cached for an hour in the server's data cache. A failed refresh throws, which keeps the
// previous post instead of caching the failure.
const cachedLatest = unstable_cache(readLatest, ["x-latest-post", X_HANDLE], { revalidate: X_REFRESH_SECONDS, tags: ["x-post"] });

export async function getLatestXPost(): Promise<XPost> {
  try {
    return await cachedLatest();
  } catch (e) {
    console.warn("[x-post] using the snapshot:", e instanceof Error ? e.message : e);
    return X_POST_SNAPSHOT;
  }
}
