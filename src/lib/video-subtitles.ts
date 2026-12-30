/**
 * Subtitles of the videos that play from our storage. English ones show from the start for everyone (user, 2026-12-28);
 * another language, or none, once picked, is remembered on the device. The languages are buttons below the video
 * (user, 2026-12-30: "list it below the video", not in the player's menu); the browser's own menu keeps working too.
 *
 * On a phone the browser draws subtitles about 10 px high, as it goes by the height of the video. There the page writes
 * them itself, large, below the picture (`line`), except in full screen, where only the browser can draw them.
 *
 * In the Ask Samarthguru chat (`chat`) the picture is as small on every screen, so the lines are always below it, and
 * subtitles start in the chat's language (user, 2026-12-30): the chat picks it, and nothing picked there is remembered.
 */

const NAMES: Record<string, string> = { hi: "हिन्दी", en: "English", ta: "தமிழ்", te: "తెలుగు", ja: "日本語" };
const BASE = "/api/video-discourses";
/** Not "video-subtitles", used on 2026-12-28 only: there Safari's own "off" was saved as the viewer's. */
const CHOICE = "subtitle-choice";
/** How long after the video starts, and after a pick, a change of the subtitles is still the browser's own doing. */
const START_MS = 1500;
const PICK_MS = 1000;
/** A phone, upright or on its side. */
const PHONE = "(max-width: 640px), (max-height: 500px)";

export interface SubtitleState {
  languages: { lang: string; name: string }[];
  /** The language that shows, or "off". */
  shown: string;
  /** What is said now, for the page to write below the video; null where the browser draws the subtitles. */
  line: string | null;
}
export interface Subtitles {
  /** Before the video's languages are known: the language to start with. One the video does not have changes nothing. */
  pick(lang: string): void;
  stop(): void;
}

const chosen = () => { try { return localStorage.getItem(CHOICE); } catch { return null; } };
const choose = (value: string) => { try { localStorage.setItem(CHOICE, value); } catch { /* not remembered in private mode */ } };

/** Adds the video's subtitles once their languages are known; the video plays without waiting. `tell` hears of every change. */
export function addSubtitles(video: HTMLVideoElement & { webkitDisplayingFullscreen?: boolean }, id: string, tell: (state: SubtitleState) => void, chat = false): Subtitles {
  let gone = false;
  let shown = "off";
  let languages: SubtitleState["languages"] = [];
  const phone = window.matchMedia(PHONE);
  let full = false;
  let first = chat ? null : chosen();
  const small = () => chat || phone.matches;
  const below = () => small() && !full;
  const current = () => [...video.textTracks].find((track) => track.language === shown);

  const report = () => {
    if (gone || !languages.length) return;
    // Empty but there in full screen: if the page moved then, the tap that opened it would land beside the video and close it.
    const line = shown === "off" || !small()
      ? null
      : full ? "" : [...(current()?.activeCues ?? [])].map((cue) => (cue as VTTCue).getCueAsHTML().textContent ?? "").join("\n");
    tell({ languages, shown, line });
  };
  // "hidden": the browser reads the subtitles and says when a line begins, but does not draw them.
  const show = () => {
    for (const track of video.textTracks) {
      const mode = track.language !== shown ? "disabled" : below() ? "hidden" : "showing";
      if (track.mode !== mode) track.mode = mode;
    }
    report();
  };
  // Browsers choose subtitles by their own settings while a video starts: Safari on iPhone turns them off, Chrome may
  // add the browser's language. Just after a viewer's first pick Safari may also switch to another language. Until
  // that is over ours are put back; any other change is the viewer's, made in the browser's own menu.
  let browserUntil = Infinity;
  let picked = false;
  const started = () => { browserUntil = performance.now() + START_MS; };
  const pick = (lang: string) => {
    if (!languages.length) { first = lang; return; }
    if (lang !== "off" && !languages.some((l) => l.lang === lang)) return;
    picked = true;
    if (browserUntil !== Infinity) browserUntil = performance.now() + PICK_MS;
    shown = lang;
    if (!chat) choose(lang);
    show();
  };
  const changed = () => {
    if (gone) return;
    const now = [...video.textTracks].filter((track) => track.mode === "showing").map((track) => track.language);
    // Nothing is drawn by the browser while the page writes the lines, so "none" is no pick there.
    if (!now.length && (below() || shown === "off")) { show(); return; }
    if (now.length === 1 && now[0] === shown) { show(); return; }
    // A player may turn one language off before it shows the picked one: that second step is part of the pick.
    const secondStep = picked && shown === "off";
    if (now.length > 1 || (performance.now() < browserUntil && !secondStep)) { show(); return; }
    pick(now[0] ?? "off");
  };
  const resized = () => {
    const was = full;
    full = !!video.webkitDisplayingFullscreen || document.fullscreenElement === video;
    // The browser may choose again as its full screen opens or closes.
    if (was !== full && browserUntil !== Infinity) browserUntil = Math.max(browserUntil, performance.now() + PICK_MS);
    if (languages.length) show();
  };

  void fetch(`${BASE}/${id}/subtitles/`).then((r) => (r.ok ? r.json() : null)).then((found: { languages?: string[] } | null) => {
    const have = found?.languages ?? [];
    if (gone || !have.length) return;
    languages = have.map((lang) => ({ lang, name: NAMES[lang] ?? lang }));
    if (first !== "off") shown = [first, "en"].find((lang) => lang && have.includes(lang)) ?? "off";
    for (const { lang, name } of languages) {
      const track = document.createElement("track");
      track.kind = "subtitles";
      track.srclang = lang;
      track.label = name;
      track.src = `${BASE}/${id}/subtitles/${lang}/`;
      track.onload = report;
      video.append(track);
      track.track.addEventListener("cuechange", report);
    }
    show();
    video.textTracks.addEventListener("change", changed);
    if (video.paused || video.readyState < 3) video.addEventListener("playing", started, { once: true });
    else started();
  }).catch(() => { /* the video plays without subtitles */ });
  phone.addEventListener("change", resized);
  document.addEventListener("fullscreenchange", resized);
  video.addEventListener("webkitbeginfullscreen", resized);
  video.addEventListener("webkitendfullscreen", resized);
  return {
    pick,
    stop() {
      gone = true;
      video.removeEventListener("playing", started);
      video.textTracks.removeEventListener("change", changed);
      phone.removeEventListener("change", resized);
      document.removeEventListener("fullscreenchange", resized);
      video.removeEventListener("webkitbeginfullscreen", resized);
      video.removeEventListener("webkitendfullscreen", resized);
    },
  };
}
