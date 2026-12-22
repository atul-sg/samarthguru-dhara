/**
 * The latest post on Samarthguru's X account (@SiddharthAulia), for the home page.
 *
 * With X API credentials in the environment (X_BEARER_TOKEN, or X_API_KEY + X_API_SECRET for an
 * app-only token) the post is read from the official X API v2. Without them, or if the API fails,
 * it is read from X's public embed feed (the one its "embed timeline" widget reads; long posts
 * come cut at 280 characters there, so their full text is read from FixTweet's public API).
 *
 * X is asked every 15 minutes (X_REFRESH_SECONDS), which is what the API's free tier allows for
 * a user's posts. If X can't be read, the last post read stays on the card; if it has never been
 * read since the server started, the card shows the snapshot below.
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
export const X_REFRESH_SECONDS = 900;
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

// ---------- official X API v2 ----------

const X_API = "https://api.x.com/2";

async function bearerToken(): Promise<string | null> {
  const direct = process.env.X_BEARER_TOKEN || process.env.TWITTER_BEARER_TOKEN;
  if (direct) return direct;
  const key = process.env.X_API_KEY || process.env.TWITTER_API_KEY;
  const secret = process.env.X_API_SECRET || process.env.TWITTER_API_SECRET;
  if (!key || !secret) return null;
  // App-only token from the consumer key and secret; X hands back the same token each time.
  const r = await fetch("https://api.x.com/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${encodeURIComponent(key)}:${encodeURIComponent(secret)}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
    },
    body: "grant_type=client_credentials",
    signal: AbortSignal.timeout(TIMEOUT),
    next: { revalidate: 86400 },
  });
  if (!r.ok) throw new Error(`X token answered ${r.status}`);
  return ((await r.json()) as { access_token?: string }).access_token || null;
}

async function xApi<T>(token: string, path: string, revalidate: number | false = false): Promise<T> {
  const r = await fetch(X_API + path, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(TIMEOUT),
    ...(revalidate === false ? { cache: "no-store" as const } : { next: { revalidate } }),
  });
  if (!r.ok) throw new Error(`X API ${path.split("?")[0]} answered ${r.status}`);
  return (await r.json()) as T;
}

type ApiTweet = {
  id: string;
  text: string;
  created_at: string;
  note_tweet?: { text: string };
  attachments?: { media_keys?: string[] };
  entities?: { urls?: { url: string; expanded_url: string }[] };
};
type ApiMedia = { media_key: string; type: string; url?: string; preview_image_url?: string; width?: number; height?: number };

async function latestFromApi(token: string): Promise<XPost> {
  // The account id never changes, so it is looked up once a week at most (or set X_USER_ID).
  const userId =
    process.env.X_USER_ID ||
    (await xApi<{ data?: { id: string } }>(token, `/users/by/username/${X_HANDLE}`, 7 * 86400)).data?.id;
  if (!userId) throw new Error("X API: account not found");
  const q = new URLSearchParams({
    max_results: "5",
    exclude: "retweets,replies",
    "tweet.fields": "created_at,note_tweet,attachments,entities",
    expansions: "attachments.media_keys",
    "media.fields": "type,url,preview_image_url,width,height",
  });
  const res = await xApi<{ data?: ApiTweet[]; includes?: { media?: ApiMedia[] } }>(token, `/users/${userId}/tweets?${q}`);
  const t = res.data?.[0];
  if (!t) throw new Error("X API: no posts");
  let text = decode(t.note_tweet?.text || t.text);
  for (const u of t.entities?.urls ?? []) text = text.split(u.url).join(u.expanded_url);
  text = text.replace(/\s*https:\/\/t\.co\/\w+\s*$/, "").trim();
  const media = (res.includes?.media ?? []).filter((m) => t.attachments?.media_keys?.includes(m.media_key));
  const photo = media.find((m) => m.type === "photo") ?? media[0];
  const imgUrl = photo?.url || photo?.preview_image_url;
  return {
    id: t.id,
    url: `${X_PROFILE}/status/${t.id}`,
    date: new Date(Date.parse(t.created_at)).toISOString(),
    text,
    image: imgUrl ? { url: imgUrl, width: photo?.width ?? 1, height: photo?.height ?? 1 } : undefined,
  };
}

async function readLatest(): Promise<XPost> {
  try {
    const token = await bearerToken();
    if (token) return await latestFromApi(token);
  } catch (e) {
    console.warn("[x-post] X API failed, trying the embed feed:", e instanceof Error ? e.message : e);
  }
  return readFromEmbedFeed();
}

// ---------- public embed feed (no credentials) ----------

async function readFromEmbedFeed(): Promise<XPost> {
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

// Cached for 15 minutes in the server's data cache. A failed refresh throws, which keeps the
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
