/**
 * Short clips for WhatsApp: the part of a discourse that answers the question, to play right in the chat. WhatsApp takes a
 * video of at most 16 MB, in H.264 without B-frames (its Android app does not play others), so a whole talk does not fit and
 * the part is made anew from our own copy, small, with ffmpeg (Dockerfile). It takes about ten seconds, so clips are kept.
 * WhatsApp fetches them from src/app/api/whatsapp/clip, which only hands out what the bot has made.
 */
import "server-only";
import { execFile } from "node:child_process";
import { createReadStream } from "node:fs";
import { mkdir, readdir, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { playFrom } from "@/lib/assistant";
import { MEMBER_APP } from "@/lib/discourses";

const SECONDS = 90;
const LONGEST_WAIT = 40_000;
const IN_LINE = 3; // more people waiting than this get the video's picture instead
const KEPT = 150; // clips, of about 4 MB
const MAX_SIZE = 15_500_000;
const NAME = /^[\w-]{11}_\d{1,5}\.mp4$/;

const folder = () => path.join(process.env.DATA_DIR || path.join(process.cwd(), "data"), "clips");
/** On globalThis: each API route has its own copy of this module. */
const store = globalThis as unknown as { waClips?: Map<string, Promise<boolean>>; waClipLast?: Promise<unknown> };

const sizeOf = (file: string) => stat(file).then((s) => s.size, () => 0);

async function make(id: string, start: number, name: string): Promise<boolean> {
  const file = path.join(folder(), name);
  const half = `${file}.part`;
  await mkdir(folder(), { recursive: true });
  try {
    await new Promise<void>((done, fail) =>
      execFile(
        "nice",
        [
          ..."-n 15 ffmpeg -v error -nostdin -y -threads 2".split(" "),
          ...["-ss", String(start), "-i", `${MEMBER_APP}/api/website/videos/${id}`, "-t", String(SECONDS), "-map", "0:v:0", "-map", "0:a:0?"],
          ...["-vf", "scale=-2:'min(480,trunc(ih/2)*2)',fps=25"],
          ..."-c:v libx264 -profile:v baseline -preset veryfast -crf 28 -maxrate 700k -bufsize 1400k -pix_fmt yuv420p -threads 2 -c:a aac -b:a 64k -ac 1 -movflags +faststart -f mp4".split(" "),
          half,
        ],
        { timeout: LONGEST_WAIT, killSignal: "SIGKILL" },
        // Never the whole error: ffmpeg writes the signed address of our copy in it.
        (e) => (e ? fail(new Error(`ffmpeg ${e.killed ? "took too long" : `stopped with ${e.code}`}`)) : done()),
      ),
    );
    const size = await sizeOf(half);
    if (size < 50_000 || size > MAX_SIZE) throw new Error(`the clip has ${size} bytes`);
    await rename(half, file);
    const files = await Promise.all((await readdir(folder())).filter((f) => NAME.test(f)).map(async (f) => ({ f, at: (await stat(path.join(folder(), f))).mtimeMs })));
    for (const { f } of files.sort((a, b) => b.at - a.at).slice(KEPT)) await rm(path.join(folder(), f), { force: true });
    return true;
  } catch (e) {
    await rm(half, { force: true }).catch(() => {});
    console.error(`whatsapp: no clip of ${id}:`, e instanceof Error ? e.message : e);
    return false;
  }
}

/** The path of the clip from this second on this site; null when it can't be made. Never throws. One is made at a time. */
export async function clipOf(id: string, start: number): Promise<string | null> {
  const from = Math.floor(playFrom(start));
  const name = `${id}_${from}.mp4`;
  if (!NAME.test(name)) return null;
  const address = `/api/whatsapp/clip/${name}`;
  if (await sizeOf(path.join(folder(), name))) return address;
  const making = (store.waClips ??= new Map());
  let mine = making.get(name);
  if (!mine) {
    if (making.size >= IN_LINE) return null;
    const next = (store.waClipLast ?? Promise.resolve()).then(() => make(id, from, name)).catch(() => false).finally(() => making.delete(name));
    store.waClipLast = next;
    making.set(name, (mine = next));
  }
  return (await mine) ? address : null;
}

/** A clip that was made, for WhatsApp to fetch. */
export async function clipFile(name: string): Promise<{ body: ReadableStream; size: number } | null> {
  const file = path.join(folder(), name);
  const size = NAME.test(name) ? await sizeOf(file) : 0;
  return size ? { body: Readable.toWeb(createReadStream(file)) as ReadableStream, size } : null;
}
