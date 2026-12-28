/**
 * Subtitles in the browser's own video player (its CC button or menu), for videos that play from our storage. English
 * ones show from the start for everyone (user, 2026-12-28); another language, or none, once picked, is remembered on
 * the device.
 */

const NAMES: Record<string, string> = { hi: "हिन्दी", en: "English", ta: "தமிழ்", te: "తెలుగు", ja: "日本語" };
const BASE = "/api/video-discourses";
const CHOICE = "video-subtitles";

const chosen = () => { try { return localStorage.getItem(CHOICE); } catch { return null; } };
const choose = (value: string) => { try { localStorage.setItem(CHOICE, value); } catch { /* not remembered in private mode */ } };

/** Adds the video's subtitles once their languages are known; the video plays without waiting. Returns what stops it. */
export function addSubtitles(video: HTMLVideoElement, id: string): () => void {
  let gone = false;
  let shown = "off";
  const show = () => { for (const track of video.textTracks) track.mode = track.language === shown ? "showing" : "disabled"; };
  const changed = () => {
    const now = [...video.textTracks].filter((track) => track.mode === "showing").map((track) => track.language);
    // A viewer's pick turns the others off; Chrome itself may add the browser's language to the one shown.
    if (now.length > 1) { show(); return; }
    if (gone || (now[0] ?? "off") === shown) return;
    shown = now[0] ?? "off";
    choose(shown);
  };
  void fetch(`${BASE}/${id}/subtitles/`).then((r) => (r.ok ? r.json() : null)).then((found: { languages?: string[] } | null) => {
    const languages = found?.languages ?? [];
    if (gone || !languages.length) return;
    for (const lang of languages) {
      const track = document.createElement("track");
      track.kind = "subtitles";
      track.srclang = lang;
      track.label = NAMES[lang] ?? lang;
      track.src = `${BASE}/${id}/subtitles/${lang}/`;
      video.append(track);
    }
    const choice = chosen();
    if (choice !== "off") shown = [choice, "en"].find((lang) => lang && languages.includes(lang)) ?? "off";
    show();
    video.textTracks.addEventListener("change", changed);
  }).catch(() => { /* the video plays without subtitles */ });
  return () => { gone = true; video.textTracks.removeEventListener("change", changed); };
}
