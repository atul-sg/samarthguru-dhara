/**
 * The newest copy of the search index "Ask Samarthguru" answers from. One ships with the app (content/videos/). A newer
 * one, put on the repository's `video-index` branch when new videos are added, is fetched into DATA_DIR/videos/, so the
 * chat learns of new videos without a deploy. Made by scripts/build-video-index.mjs; searched by src/lib/video-search.ts.
 *
 * VIDEO_INDEX_URL: where to look for a newer index (its manifest.json and files); "off" to keep to the one in the app.
 */
import "server-only";
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const SHIPPED = path.join(process.cwd(), "content", "videos");
const FETCHED = path.join(process.env.DATA_DIR || path.join(process.cwd(), "data"), "videos");
const SOURCE = process.env.VIDEO_INDEX_URL || "https://raw.githubusercontent.com/atul-sg/samarthguru-dhara/video-index";
const CHECK_EVERY = 6 * 60 * 60_000;

/** `built`: when the index was made (ISO); `files`: the SHA-256 of each. */
type Manifest = { built: string; files: Record<string, string> };

const isManifest = (m: unknown): m is Manifest => {
  const { built, files } = (m ?? {}) as Partial<Manifest>;
  return /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(String(built)) && !!files && "meta.json.gz" in files && Object.entries(files).every(([name, hash]) => /^[a-z]+(-\d+)?\.json\.gz$/.test(name) && /^[\da-f]{64}$/.test(hash));
};

async function builtAt(dir: string): Promise<string> {
  try {
    const manifest: unknown = JSON.parse(await readFile(path.join(dir, "manifest.json"), "utf8"));
    return isManifest(manifest) ? manifest.built : "";
  } catch {
    return "";
  }
}

/** The folders fetched so far, oldest first. They are named after the time the index was built. */
const fetched = async () => (await readdir(FETCHED).catch(() => [] as string[])).filter((d) => /^\d{8}T\d+Z$/.test(d)).sort();

/** The folder with the newest index. */
export async function newestIndex(): Promise<string> {
  const last = (await fetched()).at(-1);
  if (!last) return SHIPPED;
  const dir = path.join(FETCHED, last);
  return (await builtAt(dir)) > (await builtAt(SHIPPED)) ? dir : SHIPPED;
}

async function download(name: string): Promise<Buffer> {
  const res = await fetch(`${SOURCE}/${name}`, { cache: "no-store", signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function fetchNewer(): Promise<boolean> {
  const text = (await download("manifest.json")).toString("utf8");
  const manifest: unknown = JSON.parse(text);
  if (!isManifest(manifest)) throw new Error("manifest.json is not valid");
  if (manifest.built <= (await builtAt(await newestIndex()))) return false;

  const dir = path.join(FETCHED, manifest.built.replace(/[-:.]/g, ""));
  const tmp = `${dir}.tmp`;
  // What an update that failed left behind.
  for (const d of await readdir(FETCHED).catch(() => [] as string[])) if (d.endsWith(".tmp")) await rm(path.join(FETCHED, d), { recursive: true, force: true });
  await mkdir(tmp, { recursive: true });
  const names = Object.keys(manifest.files);
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let name = names.pop(); name; name = names.pop()) {
        const file = await download(name);
        // Also true while an update is half published: the next check gets it.
        if (createHash("sha256").update(file).digest("hex") !== manifest.files[name]) throw new Error(`${name} does not match the manifest`);
        await writeFile(path.join(tmp, name), file);
      }
    }),
  );
  await writeFile(path.join(tmp, "manifest.json"), text);
  await rename(tmp, dir);
  // The one before stays: a search may still be reading it.
  for (const old of (await fetched()).slice(0, -2)) await rm(path.join(FETCHED, old), { recursive: true, force: true });
  return true;
}

// On globalThis: each API route has its own copy of this module.
const shared = globalThis as typeof globalThis & { videoIndexChecked?: number };
/** Looks for a newer index, at most every six hours and without holding anyone up; calls `done` when there is one. */
export function checkForNewer(done: () => void) {
  if (SOURCE === "off" || Date.now() - (shared.videoIndexChecked ?? 0) < CHECK_EVERY) return;
  shared.videoIndexChecked = Date.now();
  fetchNewer().then(
    (newer) => newer && done(),
    (e) => console.error("video index: no update:", e instanceof Error ? e.message : e),
  );
}
