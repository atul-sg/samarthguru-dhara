/**
 * The latest post on Samarthguru's X account (@SiddharthAulia), for the home page.
 *
 * With X API credentials in the environment (X_BEARER_TOKEN, or X_API_KEY + X_API_SECRET for an
 * app-only token) the post is read from the official X API v2. Without them, or if the API fails,
 * it is read from X's public embed feed (the one its "embed timeline" widget reads; long posts
 * come cut at 280 characters there, so their full text and media are read from FixTweet's API).
 *
 * The card shows what a reader needs: the words, one picture or video, and one outside link.
 * Hashtags, t.co and picture links, and a leading verse number are taken out of the text.
 *
 * X is asked every 15 minutes (X_REFRESH_SECONDS), which is what the API's free tier allows for
 * a user's posts. If X can't be read, the last post read stays on the card; if it has never been
 * read since the server started, the card shows the snapshot below.
 */
import { unstable_cache } from "next/cache";
import { noteLive } from "@/i18n/live";

export const X_HANDLE = "SiddharthAulia";
export const X_PROFILE = `https://x.com/${X_HANDLE}`;

export type XImage = { url: string; width: number; height: number };
export type XVideo = { src: string; poster?: string; width: number; height: number; /** animated GIF: loops silently */ gif: boolean };
export type XLink = { url: string; host: string; title?: string; description?: string; image?: string };

export type XPost = {
  id: string;
  url: string;
  /** ISO time */
  date: string;
  text: string;
  image?: XImage;
  video?: XVideo;
  link?: XLink;
};

/** Shown when X can't be reached (latest post as of 2026-12-25). */
export const X_POST_SNAPSHOT: XPost = {
  id: "2136293596097814756",
  url: `${X_PROFILE}/status/2136293596097814756`,
  date: "2026-12-25T02:50:58.000Z",
  text: ["चिदानंद गोविंद की,", "कही न जाए बात ।", "नैनन से अश्रु झरे,", "होता पुलकित गात ॥", "-समर्थगुरु", "वैराग्य गीता"].join("\n"),
};

/** How often X is asked for a newer post. */
export const X_REFRESH_SECONDS = 900;
const TIMEOUT = 6000;

// ---------- text clean-up ----------

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|#39);/g, (m) => ENTITIES[m] ?? m);

const HASHTAG = /[#＃][\p{L}\p{M}\p{N}_]+/gu;
const URL_RE = /https?:\/\/\S+/g;

/**
 * The words of a post, for a reader: links out (the card shows the link on its own), hashtags
 * out (a run of them at the end or on their own line goes; one inside a sentence keeps its word),
 * a lone leading number (verse counter) out, and tidy spacing.
 */
export function readerText(raw: string): string {
  const lines = decode(raw)
    .replace(URL_RE, "")
    .split("\n")
    .map((l) => {
      // A line that is only hashtags (and punctuation) goes.
      if (/[#＃]/.test(l) && !l.replace(HASHTAG, "").replace(/[\s.,|·•\-–—]+/g, "")) return null;
      // Hashtags trailing a line go; ones inside a sentence keep their word.
      return l
        .replace(/(\s*[#＃][\p{L}\p{M}\p{N}_]+)+\s*$/u, "")
        .replace(HASHTAG, (h) => h.slice(1))
        .replace(/[ \t]{2,}/g, " ")
        .trimEnd();
    })
    .filter((l): l is string => l !== null);
  while (lines.length && !lines[0].trim()) lines.shift();
  if (lines.length > 1 && /^\s*\d{1,4}\s*[.)]?\s*$/.test(lines[0])) lines.shift();
  return lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const hostOf = (u: string) => {
  try {
    return new URL(u).host.replace(/^www\./, "");
  } catch {
    return u;
  }
};

/** Links to X itself (the post's own picture, a quoted post) aren't shown as the post's link. */
const isXLink = (u: string) =>
  /^(https?:\/\/)?((www|mobile)\.)?(x|twitter)\.com\//i.test(u) || /^(https?:\/\/)?pic\.(x|twitter)\.com\//i.test(u);

type LinkSource = { expanded_url?: string; unwound_url?: string; title?: string; description?: string; images?: { url: string }[] };

function firstLink(urls: LinkSource[]): XLink | undefined {
  for (const u of urls) {
    const href = u.unwound_url || u.expanded_url;
    if (!href || isXLink(href)) continue;
    return {
      url: href,
      host: hostOf(href),
      title: u.title?.trim() || undefined,
      description: u.description?.trim() || undefined,
      image: u.images?.[0]?.url,
    };
  }
  return undefined;
}

type Variant = { content_type?: string; bitrate?: number; url: string };
/** The best MP4 that is still light enough for a home page (about 2.2 Mbps or less). */
function pickMp4(variants: Variant[] = []): string | undefined {
  const mp4 = variants.filter((v) => v.content_type === "video/mp4" || /\.mp4(\?|$)/.test(v.url));
  mp4.sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0));
  return (mp4.find((v) => (v.bitrate ?? 0) <= 2_200_000) ?? mp4[mp4.length - 1])?.url;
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

type ApiUrl = LinkSource & { url: string };
export type ApiTweet = {
  id: string;
  text: string;
  created_at: string;
  note_tweet?: { text: string; entities?: { urls?: ApiUrl[] } };
  attachments?: { media_keys?: string[] };
  entities?: { urls?: ApiUrl[] };
};
export type ApiMedia = {
  media_key: string;
  type: string; // photo | video | animated_gif
  url?: string;
  preview_image_url?: string;
  width?: number;
  height?: number;
  variants?: Variant[];
};

/** Turns an API post into the card's shape. */
export function fromApi(t: ApiTweet, allMedia: ApiMedia[] = []): XPost {
  const urls = t.note_tweet?.entities?.urls?.length ? t.note_tweet.entities.urls : (t.entities?.urls ?? []);
  const media = allMedia.filter((m) => t.attachments?.media_keys?.includes(m.media_key));
  const vid = media.find((m) => m.type === "video" || m.type === "animated_gif");
  const photo = media.find((m) => m.type === "photo");
  const src = vid && pickMp4(vid.variants);
  return {
    id: t.id,
    url: `${X_PROFILE}/status/${t.id}`,
    date: new Date(Date.parse(t.created_at)).toISOString(),
    text: readerText(t.note_tweet?.text || t.text),
    video:
      vid && src
        ? { src, poster: vid.preview_image_url, width: vid.width ?? 16, height: vid.height ?? 9, gif: vid.type === "animated_gif" }
        : undefined,
    image: !src && photo?.url ? { url: photo.url, width: photo.width ?? 1, height: photo.height ?? 1 } : undefined,
    link: firstLink(urls),
  };
}

async function latestFromApi(token: string): Promise<XPost> {
  // The account id never changes, so it is looked up once a week at most (or set X_USER_ID).
  const userId =
    process.env.X_USER_ID || (await xApi<{ data?: { id: string } }>(token, `/users/by/username/${X_HANDLE}`, 7 * 86400)).data?.id;
  if (!userId) throw new Error("X API: account not found");
  const q = new URLSearchParams({
    max_results: "5",
    exclude: "retweets,replies",
    "tweet.fields": "created_at,note_tweet,attachments,entities",
    expansions: "attachments.media_keys",
    "media.fields": "type,url,preview_image_url,width,height,variants",
  });
  const res = await xApi<{ data?: ApiTweet[]; includes?: { media?: ApiMedia[] } }>(token, `/users/${userId}/tweets?${q}`);
  const t = res.data?.[0];
  if (!t) throw new Error("X API: no posts");
  return fromApi(t, res.includes?.media);
}

// ---------- public embed feed + FixTweet (no credentials) ----------

type RawTweet = {
  id_str: string;
  created_at: string;
  full_text?: string;
  text?: string;
  in_reply_to_status_id_str?: string | null;
  retweeted_status?: unknown;
  user?: { screen_name?: string };
  entities?: { urls?: { url: string; expanded_url: string }[] };
  extended_entities?: {
    media?: {
      type: string;
      media_url_https: string;
      original_info?: { width: number; height: number };
      video_info?: { variants?: Variant[] };
    }[];
  };
};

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

type FxMedia = { type: string; url: string; thumbnail_url?: string; width?: number; height?: number; variants?: Variant[] };
type FxTweet = { text?: string; media?: { photos?: FxMedia[]; videos?: FxMedia[] } };

async function fxTweet(id: string): Promise<FxTweet | null> {
  try {
    const r = await fetch(`https://api.fxtwitter.com/${X_HANDLE}/status/${id}`, { signal: AbortSignal.timeout(TIMEOUT), cache: "no-store" });
    return r.ok ? (((await r.json()) as { tweet?: FxTweet }).tweet ?? null) : null;
  } catch {
    return null;
  }
}

async function readFromEmbedFeed(): Promise<XPost> {
  const t = await latestFromTimeline();
  const fx = await fxTweet(t.id_str);

  let text = t.full_text ?? t.text ?? "";
  for (const u of t.entities?.urls ?? []) text = text.split(u.url).join(u.expanded_url);
  text = fx?.text?.trim() || text;

  const raw = t.extended_entities?.media ?? [];
  const rawVid = raw.find((m) => m.type === "video" || m.type === "animated_gif");
  const fxVid = fx?.media?.videos?.[0];
  const src = (fxVid && (pickMp4(fxVid.variants) || fxVid.url)) || (rawVid && pickMp4(rawVid.video_info?.variants));
  const rawPhoto = raw.find((m) => m.type === "photo");
  const fxPhoto = fx?.media?.photos?.[0];
  const photoUrl = (rawPhoto?.media_url_https || fxPhoto?.url || "").replace(/\?name=\w+$/, "");

  const links: LinkSource[] = (t.entities?.urls ?? []).map((u) => ({ expanded_url: u.expanded_url }));
  if (!links.length) for (const u of text.match(URL_RE) ?? []) links.push({ expanded_url: u });

  return {
    id: t.id_str,
    url: `${X_PROFILE}/status/${t.id_str}`,
    date: new Date(Date.parse(t.created_at)).toISOString(),
    text: readerText(text),
    video: src
      ? {
          src,
          poster: fxVid?.thumbnail_url || rawVid?.media_url_https,
          width: fxVid?.width ?? rawVid?.original_info?.width ?? 16,
          height: fxVid?.height ?? rawVid?.original_info?.height ?? 9,
          gif: fxVid?.type === "gif" || rawVid?.type === "animated_gif",
        }
      : undefined,
    image:
      !src && photoUrl
        ? {
            url: photoUrl,
            width: rawPhoto?.original_info?.width ?? fxPhoto?.width ?? 1,
            height: rawPhoto?.original_info?.height ?? fxPhoto?.height ?? 1,
          }
        : undefined,
    link: firstLink(links),
  };
}

// ---------- cache ----------

async function readLatest(): Promise<XPost> {
  try {
    const token = await bearerToken();
    if (token) return await latestFromApi(token);
  } catch (e) {
    console.warn("[x-post] X API failed, trying the embed feed:", e instanceof Error ? e.message : e);
  }
  return readFromEmbedFeed();
}

// Cached for 15 minutes in the server's data cache. A failed refresh throws, which keeps the
// previous post instead of caching the failure. The "v2" in the key keeps a post cached in the
// old shape (before video and link) from being served after a deploy.
const cachedLatest = unstable_cache(readLatest, ["x-latest-post", X_HANDLE, "v2"], {
  revalidate: X_REFRESH_SECONDS,
  tags: ["x-post"],
});

export async function getLatestXPost(): Promise<XPost> {
  try {
    const post = await cachedLatest();
    noteLive("text", [...post.text.split("\n"), post.link?.title]);
    return post;
  } catch (e) {
    console.warn("[x-post] using the snapshot:", e instanceof Error ? e.message : e);
    return X_POST_SNAPSHOT;
  }
}
