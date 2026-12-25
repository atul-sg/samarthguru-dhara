/**
 * Hindi for the texts that come from the calendar and the CRM: program names and descriptions, venues, addresses,
 * acharyas and coordinators. Editors add those at any time, so they can't all wait in the dictionaries.
 *
 * A text without Hindi is sent to Sarvam (SARVAM_API_KEY) the first time the site reads it, and the answer is kept
 * in DATA_DIR/hindi-live.json, so each text is translated once. Until then, or without a key, it shows in English.
 * hi/live.json holds the texts known when the site was built. A line in ui.json or content.json always wins, so a
 * translation is corrected by adding it there.
 */
import "server-only";
import { promises as fs, readFileSync } from "node:fs";
import { request } from "node:https";
import path from "node:path";
import { makeTranslate, normal } from "./translate";
import { SHORT_FORMS, TERMS } from "./terms";
import content from "./hi/content.json";
import live from "./hi/live.json";
import ui from "./hi/ui.json";

/** Names of people and places have short forms of their own ("Sw.", "MA"), see spelledOut. */
type Kind = "name" | "text";

const KEY = (process.env.SARVAM_API_KEY || "").trim();
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "hindi-live.json");
const BATCH_CHARS = 1300; // Sarvam takes 2,000 at a time, and the terms make a text longer
const PAUSE_MS = 1100; // 60 requests a minute
const RETRY_MS = 10 * 60_000;
/** A ceiling on the cost (about Rs 20 per 10,000 characters) should the calendar ever send something odd. */
const DAY_CHARS = 150_000;
/** The longest a page waits for a new text's Hindi before it shows the English. */
const WAIT_MS = 8000;

type State = {
  saved: Record<string, string>;
  known: Map<string, string>;
  queue: Map<string, Kind>;
  failed: Set<string>;
  running: Promise<void> | null;
  pausedUntil: number;
  day: string;
  sent: number;
};

function start(): State {
  let saved: Record<string, string> = {};
  try {
    saved = JSON.parse(readFileSync(FILE, "utf8"));
  } catch {
    // nothing translated on this server yet
  }
  const known = new Map(Object.entries({ ...saved, ...(live as Record<string, string>) }).map(([en, hi]) => [normal(en), hi]));
  return { saved, known, queue: new Map(), failed: new Set(), running: null, pausedUntil: 0, day: "", sent: 0 };
}

// Shared by every bundle of the server, so that a text is never sent twice.
const shared = globalThis as { __hindiLive?: State };
const state = (shared.__hindiLive ??= start());

/** English to Hindi with every text the server knows. */
export const translate = makeTranslate(ui, content, (key) => state.known.get(key));

/** The Hindi pages' texts that aren't in ui.json, for the browser: see LiveTexts. */
const inBrowser = makeTranslate(ui);

/** Every text inside `value` (the data a "use client" component is given) whose Hindi the browser doesn't have. */
export function liveTextsIn(value: unknown): Record<string, string> | null {
  const out: Record<string, string> = {};
  const seen = new Set<unknown>();
  const visit = (v: unknown) => {
    if (typeof v === "string") {
      if (seen.has(v) || !/[A-Za-z]/.test(v)) return;
      seen.add(v);
      const hi = translate(v);
      if (hi !== v && inBrowser(v) !== hi) out[v.trim()] = hi.trim();
    } else if (v && typeof v === "object" && !seen.has(v) && !("$$typeof" in v)) {
      seen.add(v);
      Object.values(v).forEach(visit);
    }
  };
  visit(value);
  return Object.keys(out).length ? out : null;
}

const needsHindi = (text: string) =>
  /[A-Za-z]{2}/.test(text) &&
  !/[\u0900-\u097F]/.test(text) && // already in Hindi
  !/^\S+(?:@|:\/\/)\S+$/.test(text) &&
  !state.known.has(normal(text)) &&
  /[A-Za-z]{2}/.test(translate(text));

/** A very long text goes in pieces of whole sentences; makeTranslate puts their Hindi together again. */
function pieces(raw: string | null | undefined): string[] {
  const out: string[] = [];
  for (const sentence of (raw || "").replace(/\s+/g, " ").trim().split(/(?<=[.!?]) (?=[A-Z])/)) {
    const last = out.at(-1);
    if (last && last.length + sentence.length < BATCH_CHARS) out[out.length - 1] = `${last} ${sentence}`;
    else out.push(sentence);
  }
  return out.filter((s) => s && s.length <= BATCH_CHARS);
}

/** Asks for the Hindi of texts just read from an API. Returns at once; the work is done in the background. */
export function noteLive(kind: Kind, texts: (string | null | undefined)[]) {
  if (!KEY || process.env.NEXT_PHASE === "phase-production-build") return;
  for (const text of texts.flatMap(pieces)) {
    if (!state.queue.has(text) && !state.failed.has(text) && needsHindi(text)) state.queue.set(text, kind);
  }
  if (state.queue.size && !state.running && Date.now() >= state.pausedUntil)
    state.running = work()
      .catch((err) => {
        state.pausedUntil = Date.now() + RETRY_MS;
        console.error("[hindi]", err instanceof Error ? err.message : err);
      })
      .finally(() => (state.running = null));
}

/** Resolves once the texts asked for are translated, or after a few seconds. */
export async function liveReady() {
  if (!state.running) return;
  let timer: NodeJS.Timeout | undefined;
  await Promise.race([state.running, new Promise((r) => (timer = setTimeout(r, WAIT_MS)))]);
  clearTimeout(timer);
}

async function work() {
  await sleep(50); // the reads of one page come together
  while (state.queue.size) {
    const [kind] = state.queue.values();
    const batch: string[] = [];
    let size = 0;
    for (const [text, k] of state.queue) {
      if (k !== kind) continue;
      // "Reiki-3 (E)" needs no asking once "Reiki-3" is known.
      if (!needsHindi(text)) {
        state.queue.delete(text);
        continue;
      }
      size += text.length + 6;
      if (batch.length && (batch.length === 20 || size > BATCH_CHARS)) break;
      batch.push(text);
    }
    if (!batch.length) continue;
    const found = await ask(kind, batch);
    if (found || batch.length === 1) batch.forEach((text, i) => keep(text, found?.[i]));
    // Some numbers were lost, so no answer can be trusted to its text: ask for these one at a time.
    else
      for (const text of batch) {
        await sleep(PAUSE_MS);
        keep(text, (await ask(kind, [text]))?.[0]);
      }
    await save();
    await sleep(PAUSE_MS);
  }
}

function keep(text: string, hi: string | undefined) {
  state.queue.delete(text);
  if (!hi) return void state.failed.add(text); // stays in English until the server restarts
  state.saved[text] = hi;
  state.known.set(normal(text), hi);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function save() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(`${FILE}.tmp`, JSON.stringify(state.saved, null, 2) + "\n");
  await fs.rename(`${FILE}.tmp`, FILE);
}

/** The Hindi of each text, or null when the answer doesn't have every one of them. */
async function ask(kind: Kind, texts: string[]): Promise<string[] | null> {
  const input = texts.map((t, i) => `[${i + 1}] ${kind === "name" ? spelledOut(t) : withTerms(t)}`).join("\n");
  const today = new Date().toISOString().slice(0, 10);
  if (state.day !== today) Object.assign(state, { day: today, sent: 0 });
  if ((state.sent += input.length) > DAY_CHARS) throw new Error("Today's limit of characters to translate is reached.");

  const answer = await post({
    input,
    source_language_code: "en-IN",
    target_language_code: "hi-IN",
    model: "sarvam-translate:v1",
    mode: "formal",
    numerals_format: "international",
    speaker_gender: "Male",
  });

  const found = new Map([...String(answer.translated_text || "").matchAll(/\[(\d+)\]\s*([^[]*)/g)].map((m) => [Number(m[1]), m[2].replace(/\s+/g, " ").trim()]));
  // A name or title gets no full stop of its own.
  const out = texts.map((t, i) => (found.get(i + 1) || "").replace(/।$/, (stop) => (/[.!?:]$/.test(t) ? stop : "")));
  // Now and then a word comes back in another Indian script.
  return found.size === texts.length && out.every((hi) => hi && !/[\u0980-\u0DFF]/.test(hi)) ? out : null;
}

const withTerms = (text: string) =>
  [...SHORT_FORMS, ...TERMS].reduce((s, [en, hi]) => s.replace(en, hi), text).replace(/[[\]]/g, "");

/** "SW. ANTAR RISHI" to "Swami Antar Rishi": read letter by letter, the short forms come out wrong. */
const spelledOut = (name: string) =>
  name
    .replace(/[[\]]/g, "")
    .replace(/\b[A-Z]{3,}\b/g, (w) => w[0] + w.slice(1).toLowerCase())
    .replace(/\bsw\b\.? ?/gi, "Swami ")
    .replace(/\bmaa?\b\.? ?/gi, "Maa ")
    .replace(/\bach\b\.? ?/gi, "Acharya ")
    .replace(/(\w)ji\b/g, "$1 ji");

/** node:https and not fetch: Next ties a fetch to the page being made, and this outlives it. */
function post(body: object): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const req = request(
      "https://api.sarvam.ai/translate",
      { method: "POST", headers: { "Content-Type": "application/json", "api-subscription-key": KEY }, timeout: 30_000 },
      (res) => {
        let text = "";
        res.setEncoding("utf8");
        res.on("data", (d) => (text += d));
        res.on("error", reject);
        res.on("end", () => {
          if (res.statusCode !== 200) return reject(new Error(`Sarvam answered ${res.statusCode}: ${text.slice(0, 200)}`));
          try {
            resolve(JSON.parse(text));
          } catch (err) {
            reject(err);
          }
        });
      },
    );
    req.on("timeout", () => req.destroy(new Error("Sarvam took too long to answer.")));
    req.on("error", reject);
    req.end(JSON.stringify(body));
  });
}
