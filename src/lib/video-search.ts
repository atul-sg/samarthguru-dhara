/**
 * Finds the passages of Samarthguru's video discourses that match a question (BM25 over one-minute passages of
 * the subtitles, with the video titles weighing in). The index in content/videos/ is made by
 * scripts/build-video-index.mjs, and newer ones are fetched (src/lib/video-index.ts); its files are read as they are needed
 * and the last ones used are kept.
 */
import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { gunzip } from "node:zlib";
import { checkForNewer, newestIndex } from "./video-index";
import { shardOf, tokens } from "./video-tokens.mjs";

const KEPT_FILES = 60;
const unzip = promisify(gunzip);

type Meta = {
  shards: number;
  perFile: number;
  /** [YouTube id, title, number of its first passage] */
  videos: [string, string, number][];
  /** Second a passage starts at; -1 for the video's description. */
  start: number[];
  length: number[];
  average: number;
};
/** For a word: [passage, times it occurs, passage, times, …] and the videos with it in the title. */
type Terms = Record<string, [number[], number[]]>;
export type Passage = { id: string; title: string; start: number; text: string };

/** Reads the files of the index in `dir`. */
function reader(dir: string) {
  const files = new Map<string, Promise<unknown>>();
  return function load<T>(name: string): Promise<T> {
    const kept = files.get(name);
    files.delete(name);
    const file = kept ?? readFile(path.join(dir, `${name}.json.gz`)).then(unzip).then((b) => JSON.parse(b.toString("utf8")));
    files.set(name, file);
    if (!kept) file.catch(() => files.delete(name));
    if (files.size > KEPT_FILES) files.delete(files.keys().next().value!);
    return file as Promise<T>;
  };
}

async function openIndex() {
  const load = reader(await newestIndex());
  const meta = await load<Meta>("meta");
  const videoOf = new Uint16Array(meta.start.length);
  meta.videos.forEach(([, , first], v) => videoOf.fill(v, first, meta.videos[v + 1]?.[2] ?? meta.start.length));
  return { ...meta, videoOf, load };
}

// On globalThis: each API route has its own copy of this module.
const shared = globalThis as typeof globalThis & { videoIndex?: ReturnType<typeof openIndex> };
const forget = () => void (shared.videoIndex = undefined);
function getIndex() {
  checkForNewer(forget);
  return (shared.videoIndex ??= openIndex().catch((e) => {
    forget();
    throw e;
  }));
}

/** The title of a video in the index; undefined for any other. */
export async function videoTitle(id: string): Promise<string | undefined> {
  return (await getIndex()).videos.find((v) => v[0] === id)?.[1].replace(/^[\s|]+|[\s|]+$/g, "");
}

/** `queries`: search words with their weight. At most two passages of a video, besides its description. */
export async function searchVideos(queries: [text: string, weight: number][], limit = 8): Promise<Passage[]> {
  const meta = await getIndex();
  const weights = new Map<string, number>();
  for (const [text, weight] of queries) for (const t of tokens(text)) weights.set(t, Math.max(weights.get(t) ?? 0, weight));

  const count = meta.start.length;
  const score = new Float32Array(count);
  const matched = new Uint8Array(count);
  const titleScore = new Float32Array(meta.videos.length);
  await Promise.all(
    [...weights].slice(0, 40).map(async ([term, weight]) => {
      const shard = await meta.load<Terms>(`terms-${shardOf(term, meta.shards)}`);
      if (!Object.hasOwn(shard, term)) return;
      const [passages, titles] = shard[term];
      const rare = (n: number, of: number) => Math.log(1 + (of - n + 0.5) / (n + 0.5));
      const idf = rare(passages.length / 2, count);
      for (let i = 0; i < passages.length; i += 2) {
        const p = passages[i];
        const times = passages[i + 1];
        score[p] += (weight * idf * times * 2.2) / (times + 1.2 * (0.4 + (0.6 * meta.length[p]) / meta.average));
        matched[p]++;
      }
      for (const v of titles) titleScore[v] += weight * rare(titles.length, meta.videos.length);
    }),
  );

  const ranked: [number, number][] = [];
  for (let p = 0; p < count; p++) {
    const s = score[p] * (1 + 0.12 * Math.min(matched[p], 6)) + 1.1 * titleScore[meta.videoOf[p]];
    if (s > 0) ranked.push([s, p]);
  }
  ranked.sort((a, b) => b[0] - a[0]);

  const taken = new Map<string, number>();
  const best: number[] = [];
  for (const [, p] of ranked) {
    const key = `${meta.videoOf[p]}${meta.start[p] < 0 ? " about" : ""}`;
    const n = taken.get(key) ?? 0;
    if (n >= 2) continue;
    taken.set(key, n + 1);
    best.push(p);
    if (best.length === limit) break;
  }
  return Promise.all(
    best.map(async (p) => {
      const v = meta.videoOf[p];
      const [id, title, first] = meta.videos[v];
      const texts = await meta.load<string[][]>(`text-${Math.floor(v / meta.perFile)}`);
      return { id, title: title.replace(/^[\s|]+|[\s|]+$/g, ""), start: meta.start[p], text: texts[v % meta.perFile][p - first] };
    }),
  );
}
