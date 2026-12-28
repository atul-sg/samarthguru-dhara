/**
 * Subtitles in the browser's own video player (its CC button or menu), for videos that play from our storage. English
 * ones show from the start for everyone (user, 2026-12-28); another language, or none, once picked, is remembered on
 * the device.
 */

const NAMES: Record<string, string> = { hi: "हिन्दी", en: "English", ta: "தமிழ்", te: "తెలుగు", ja: "日本語" };
const BASE = "/api/video-discourses";
/** Not "video-subtitles", used on 2026-12-28 only: there Safari's own "off" was saved as the viewer's. */
const CHOICE = "subtitle-choice";
/** How long after the video starts, and after a pick, a change of the subtitles is still the browser's own doing. */
const START_MS = 1500;
const PICK_MS = 1000;

const chosen = () => { try { return localStorage.getItem(CHOICE); } catch { return null; } };
const choose = (value: string) => { try { localStorage.setItem(CHOICE, value); } catch { /* not remembered in private mode */ } };

/** Adds the video's subtitles once their languages are known; the video plays without waiting. Returns what stops it. */
export function addSubtitles(video: HTMLVideoElement, id: string): () => void {
  let gone = false;
  let shown = "off";
  const show = () => { for (const track of video.textTracks) track.mode = track.language === shown ? "showing" : "disabled"; };
  // Browsers choose subtitles by their own settings while a video starts: Safari on iPhone turns them off, Chrome may
  // add the browser's language. Just after a viewer's first pick Safari may also switch to another language. Until
  // that is over ours are put back; any other change is the viewer's.
  let browserUntil = Infinity;
  let picked = false;
  const started = () => { browserUntil = performance.now() + START_MS; };
  const changed = () => {
    const now = [...video.textTracks].filter((track) => track.mode === "showing").map((track) => track.language);
    if (gone || (now.length < 2 && (now[0] ?? "off") === shown)) return;
    // A player may turn one language off before it shows the picked one: that second step is part of the pick.
    const secondStep = picked && shown === "off";
    if (now.length > 1 || (performance.now() < browserUntil && !secondStep)) { show(); return; }
    picked = true;
    browserUntil = performance.now() + PICK_MS;
    shown = now[0] ?? "off";
    choose(shown);
  };
  void fetch(`${BASE}/${id}/subtitles/`).then((r) => (r.ok ? r.json() : null)).then((found: { languages?: string[] } | null) => {
    const languages = found?.languages ?? [];
    if (gone || !languages.length) return;
    const choice = chosen();
    if (choice !== "off") shown = [choice, "en"].find((lang) => lang && languages.includes(lang)) ?? "off";
    for (const lang of languages) {
      const track = document.createElement("track");
      track.kind = "subtitles";
      track.srclang = lang;
      track.label = NAMES[lang] ?? lang;
      track.src = `${BASE}/${id}/subtitles/${lang}/`;
      video.append(track);
    }
    show();
    video.textTracks.addEventListener("change", changed);
    if (video.paused || video.readyState < 3) video.addEventListener("playing", started, { once: true });
    else started();
  }).catch(() => { /* the video plays without subtitles */ });
  return () => { gone = true; video.removeEventListener("playing", started); video.textTracks.removeEventListener("change", changed); };
}
