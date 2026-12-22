"use client";

import { Children, useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useLocalize } from "@/i18n/client";
import Burst from "./Burst";
import Seeker from "./Seeker";

type Stage = { from: number; to: number; name: string };
type Point = [x: number, y: number];

/**
 * Where the levels stand on the mountain, in % of the scene. Each stage is one bend of the path,
 * every bend shorter than the one below; Param Pad is on the summit and the last two are in the sky.
 */
const BENDS: { from: Point; to: Point; count: number }[] = [
  { from: [9, 93], to: [90, 84], count: 8 },
  { from: [82, 73], to: [20, 66], count: 6 },
  { from: [27, 56.5], to: [71, 50.5], count: 5 },
  { from: [63, 42], to: [38, 38.5], count: 3 },
];
const POINTS: Point[] = [
  ...BENDS.flatMap(({ from, to, count }) =>
    Array.from({ length: count }, (_, i): Point => {
      const t = i / (count - 1);
      return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * 1.4];
    }),
  ),
  [43, 31.5],
  [57, 28],
  [45, 23],
  [50, 15.5],
  [66, 10],
  [83, 6.5],
];

/** A smooth curve through the levels, one piece per step. */
const STEPS = POINTS.slice(1).map((p2, i) => {
  const p1 = POINTS[i];
  const p0 = POINTS[i - 1] ?? p1;
  const p3 = POINTS[i + 2] ?? p2;
  const c = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
  return `C${c.map((v) => v.toFixed(2)).join(" ")} ${p2.join(" ")}`;
});
const curve = (from: number, to: number) => `M${POINTS[from - 1].join(" ")}${STEPS.slice(from - 1, to - 1).join("")}`;

/** The mountain with its levels to click, and the card (one child per level) of the chosen one. */
export default function PathScene({
  levels,
  stages,
  summit,
  children,
}: {
  levels: { n: number; name: string; milestone?: string }[];
  stages: Stage[];
  summit: number;
  children: ReactNode;
}) {
  const L = useLocalize();
  const [level, setLevel] = useState(1);
  const [walking, setWalking] = useState(false);
  const stage = stages.findIndex((s) => level <= s.to) + 1;
  const [x, y] = POINTS[level - 1];

  useEffect(() => {
    if (!walking) return;
    if (level >= summit) return setWalking(false);
    const timer = setTimeout(() => setLevel(level + 1), 1300);
    return () => clearTimeout(timer);
  }, [walking, level, summit]);

  const go = (n: number) => {
    setWalking(false);
    setLevel(n);
  };
  const walk = () => {
    if (!walking && level >= summit) setLevel(1);
    setWalking(!walking);
  };

  return L(
    <div className="grid overflow-hidden rounded-lg bg-white shadow-soft lg:grid-cols-[1.55fr_1fr]">
      <div className="relative h-[500px] overflow-hidden bg-gradient-to-b from-sun via-sun-soft to-cream-soft sm:h-[640px]">
        <div
          className="absolute left-1/2 top-[15.5%] aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-700"
          style={{ background: "radial-gradient(circle, #fff 0%, #fff8e1 22%, transparent 68%)", opacity: 0.45 + 0.55 * (Math.min(level, summit) / summit) }}
        />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <path d="M0 62 L14 47 L22 53 L33 38 L50 58 L68 40 L79 51 L89 43 L100 56 V100 H0Z" className="fill-leaf" opacity="0.16" />
          <path d="M0 78 L10 70 L20 60 L28 49 L33 45 L38 33 L43 26 L47 17.5 L50 14.5 L53 18 L58 24 L62 33 L69 42 L76 50 L84 62 L92 71 L100 77 V100 H0Z" className="fill-forest" />
          <path d="M50 14.5 L53 18 L58 24 L62 33 L69 42 L76 50 L84 62 L92 71 L100 77 V100 H62 L66 82 L58 68 L62 55 L54 43 L57 33 L51 25Z" className="fill-night" opacity="0.6" />
          <path d={curve(1, summit)} fill="none" className="stroke-white" opacity="0.4" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={curve(summit, levels.length)} fill="none" className="stroke-forest" opacity="0.6" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          {level > 1 && <path d={curve(1, level)} fill="none" className="stroke-sun" strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
        </svg>

        {levels.map(({ n, name, milestone }) => {
          const [px, py] = POINTS[n - 1];
          const look =
            n === level
              ? "bg-white text-forest ring-4 ring-sun"
              : n < level
                ? "bg-sun text-ink"
                : n > summit
                  ? "bg-cream-soft text-forest ring-1 ring-forest/50"
                  : milestone
                    ? "bg-night text-sun"
                    : "bg-night text-white ring-1 ring-white/60";
          return (
            <button
              key={n}
              type="button"
              title={name}
              aria-label={name}
              aria-pressed={n === level}
              onClick={() => go(n)}
              style={{ left: `${px}%`, top: `${py}%` }}
              className={`absolute z-10 grid -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full font-head font-extrabold transition before:absolute before:-inset-1.5 before:rounded-full hover:scale-110 ${
                n === summit ? "h-10 w-10 text-base sm:h-12 sm:w-12 sm:text-lg" : "h-7 w-7 text-xs sm:h-9 sm:w-9 sm:text-sm"
              }`}
            >
              {milestone && <Burst className="absolute -inset-2 fill-sun drop-shadow sm:-inset-2.5" />}
              <span className={`relative grid h-full w-full place-items-center rounded-full ${look}`}>{n}</span>
            </button>
          );
        })}
        <span className="pointer-events-none absolute right-[59%] top-[13.5%] sm:right-[56%] font-head text-base font-extrabold text-night sm:text-xl">
          Param Pad
        </span>
        <div
          className="pointer-events-none absolute z-[5] -translate-x-1/2 -translate-y-[88%] transition-all duration-700"
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          <Seeker stage={stage} tone={level >= summit ? "text-forest" : "text-white"} className="h-20 w-20 sm:h-28 sm:w-28" />
        </div>
      </div>

      <div className="flex flex-col p-6 sm:p-8">
        <div className="flex items-end gap-2">
          <button type="button" aria-label="Previous level" disabled={level === 1} onClick={() => go(level - 1)} className="btn btn-ghost !px-3">
            <ChevronLeft size={20} />
          </button>
          <div className="field min-w-0 flex-1">
            <label htmlFor="sadhna-level">Your level</label>
            <select id="sadhna-level" value={level} onChange={(e) => go(Number(e.target.value))} className="input min-h-[46px]">
              {levels.map(({ n, name }) => (
                <option key={n} value={n}>
                  {n}
                  {". "}
                  {name}
                </option>
              ))}
            </select>
          </div>
          <button type="button" aria-label="Next level" disabled={level === levels.length} onClick={() => go(level + 1)} className="btn btn-ghost !px-3">
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="grid flex-1 content-start py-7" aria-live={walking ? "off" : "polite"}>
          {Children.toArray(children)[level - 1]}
        </div>
        <button type="button" onClick={walk} className="btn btn-sun w-full">
          {walking ? <Pause size={18} /> : <Play size={18} />}
          {walking ? "Pause" : "Walk the path to Param Pad"}
        </button>
      </div>

      <div className="bg-night p-6 text-white sm:p-8 lg:col-span-2">
        <h2 className="mb-5 text-xl !text-white">Milestones: the Enlightenments on your path</h2>
        <ol className="grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-5">
          {levels
            .filter((lv) => lv.milestone)
            .map(({ n, name, milestone }) => (
              <li key={n}>
                <button
                  type="button"
                  onClick={() => go(n)}
                  aria-pressed={n === level}
                  className={`flex h-full w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left transition hover:bg-white/10 lg:flex-col lg:items-start ${n === level ? "bg-white/15" : ""}`}
                >
                  <span className={`relative grid h-14 w-14 shrink-0 place-items-center font-head text-lg font-extrabold ${n <= level ? "text-ink" : "text-sun"}`}>
                    <Burst className={`absolute inset-0 ${n <= level ? "fill-sun" : "fill-none stroke-sun [stroke-width:4]"}`} />
                    <span className="relative">{n}</span>
                  </span>
                  <span>
                    <b className="block font-head leading-snug text-sun">{milestone}</b>
                    <span className="text-white/85">{name}</span>
                  </span>
                </button>
              </li>
            ))}
        </ol>
      </div>
    </div>,
  );
}
