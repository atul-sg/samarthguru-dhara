/**
 * WordPress also published 30 regional copies of the guru articles at /in/en/spiritual-gurus/…
 * and /us/en/spiritual-gurus/…. They were the same text, their canonical pointed to the main
 * /spiritual-gurus/<slug>/ article, and WordPress redirected them there. This keeps that: the
 * main articles are served, each regional copy permanently redirects to its main article.
 * (Plain module with relative imports so next.config.ts can use it too.)
 */
import gurus from "../content/wp/gurus.json";

type Raw = { path: string; title: string };
const MAIN_PREFIX = "/spiritual-gurus/";
const key = (title: string) =>
  title
    .toLowerCase()
    .replace(/\s+[-–]\s+in\s*$/, "")
    .replace(/[^a-z]/g, "")
    .slice(0, 40);

const all = gurus as Raw[];
const main = new Map(all.filter((g) => g.path.startsWith(MAIN_PREFIX)).map((g) => [key(g.title), g.path]));

export const isMainGuruPath = (path: string) => path.startsWith(MAIN_PREFIX);

/** [regional path, main path] for every regional copy that has a main article. */
export const REGIONAL_GURU_REDIRECTS: [string, string][] = all
  .filter((g) => !g.path.startsWith(MAIN_PREFIX))
  .map((g): [string, string] => [g.path, main.get(key(g.title)) || MAIN_PREFIX])
  .filter(([from]) => /^\/[a-z]{2}\/[a-z]{2}\/spiritual-gurus\//.test(from));
