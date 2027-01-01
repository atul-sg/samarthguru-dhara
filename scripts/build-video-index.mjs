/**
 * Builds content/videos/, the search index "Ask Samarthguru" finds its answers in (src/lib/video-search.ts).
 * Usage: node scripts/build-video-index.mjs <samarthguru-videos.sqlite>
 * Put on the `video-index` branch, the files reach the live chat within hours, without a deploy (src/lib/video-index.ts).
 *
 * The database has the tables videos (video_id, title, english_title, description, kind, visibility, views) and
 * cues (video_id, lang, start, text). Like the video discourses page, the index leaves out private and unlisted
 * videos, Shorts, and talks by the Acharyas. Subtitles are cut into passages of a minute; both the Hindi and the
 * English ones are searched, and the Hindi text (the language he speaks) is kept to answer from.
 */
import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { gzipSync } from "node:zlib";
import { shardOf, tokens } from "../src/lib/video-tokens.mjs";

const [, , source] = process.argv;
if (!source) throw new Error("Usage: node scripts/build-video-index.mjs <samarthguru-videos.sqlite>");
const OUT = new URL("../content/videos/", import.meta.url);
const WINDOW = 60;
const SHARDS = 128;
const PER_FILE = 20;

/** A talk by an Acharya names them in its title; one of Samarthguru's own about acharyas names him. */
const byAcharya = (title) =>
  /\bacharya\b|आचार्य/i.test(title) && (/\bby acharya\b/i.test(title) || !/(समर्थगुरु|समर्थगुरू|सद्गुरु) सिद्धार्थ|(samarthguru|sadguru) siddharth/i.test(title));

const db = new DatabaseSync(source, { readOnly: true });
const videos = db
  .prepare("SELECT * FROM videos WHERE visibility = 'public' AND kind <> 'short' ORDER BY views DESC, video_id")
  .all()
  .filter((v) => !byAcharya(`${v.title} ${v.english_title ?? ""}`));
const cuesOf = db.prepare("SELECT lang, start, text FROM cues WHERE video_id = ? AND lang IN ('en', 'hi') ORDER BY start");

/** The description without its links, phone numbers, hashtags and chapter list. */
const describe = (text) =>
  (text || "")
    .split("\n")
    .filter((l) => l.trim() && !/https?:|www\.|\+91|\d{10}|^\s*#|subscribe|facebook|instagram|twitter|whatsapp|connect with us|live from|ऑनलाइन प्रोग्राम|^\s*(\d+:)?\d+:\d\d/i.test(l))
    .join(" ")
    .replace(/\s+/g, " ")
    .slice(0, 1200);

const meta = { shards: SHARDS, perFile: PER_FILE, videos: [], start: [], length: [], average: 0 };
const terms = Array.from({ length: SHARDS }, () => new Map());
const entry = (t) => {
  const shard = terms[shardOf(t, SHARDS)];
  if (!shard.has(t)) shard.set(t, { passages: [], videos: [] });
  return shard.get(t);
};
const manifest = { built: new Date().toISOString(), files: {} };
const write = (name, data) => {
  const file = gzipSync(JSON.stringify(data), { level: 9 });
  writeFileSync(new URL(`${name}.json.gz`, OUT), file);
  manifest.files[`${name}.json.gz`] = createHash("sha256").update(file).digest("hex");
};

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

let texts = [];
videos.forEach((v, i) => {
  meta.videos.push([v.video_id, v.title, meta.start.length]);
  for (const t of new Set(tokens(`${v.title} ${v.english_title ?? ""}`))) entry(t).videos.push(i);

  const minutes = new Map();
  for (const { lang, start, text } of cuesOf.all(v.video_id)) {
    const said = text.replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();
    if (!said) continue;
    const n = Math.floor(start / WINDOW);
    if (!minutes.has(n)) minutes.set(n, { start, en: [], hi: [] });
    minutes.get(n)[lang].push(said);
  }
  // [start in seconds or -1 for the description, text searched, text kept]
  const passages = [];
  const about = describe(v.description);
  if (about) passages.push([-1, about, about]);
  for (const [, m] of [...minutes].sort((a, b) => a[0] - b[0])) {
    const en = m.en.join(" ");
    const hi = m.hi.join(" ");
    if (en.length + hi.length > 60) passages.push([Math.floor(m.start), `${en} ${hi}`, hi.length > 40 ? hi : en]);
  }
  for (const [start, searched] of passages) {
    const words = tokens(searched);
    const counts = new Map();
    for (const w of words) counts.set(w, (counts.get(w) || 0) + 1);
    for (const [w, n] of counts) entry(w).passages.push(meta.start.length, n);
    meta.start.push(start);
    meta.length.push(words.length);
    meta.average += words.length;
  }
  texts.push(passages.map((p) => p[2]));
  if (texts.length === PER_FILE || i === videos.length - 1) {
    write(`text-${Math.floor(i / PER_FILE)}`, texts);
    texts = [];
  }
});
meta.average /= meta.start.length;
write("meta", meta);
terms.forEach((shard, n) => write(`terms-${n}`, Object.fromEntries([...shard].map(([t, e]) => [t, [e.passages, e.videos]]))));
writeFileSync(new URL("manifest.json", OUT), JSON.stringify(manifest));
console.log(`${videos.length} videos, ${meta.start.length} passages`);
