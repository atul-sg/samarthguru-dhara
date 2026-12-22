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
export const POINTS: Point[] = [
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

/** The mountain and its path, lit up to the given level. Fills its (relative) parent. */
export function MountainArt({ level, summit, last }: { level: number; summit: number; last: number }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <path d="M0 62 L14 47 L22 53 L33 38 L50 58 L68 40 L79 51 L89 43 L100 56 V100 H0Z" className="fill-leaf" opacity="0.16" />
      <path d="M0 78 L10 70 L20 60 L28 49 L33 45 L38 33 L43 26 L47 17.5 L50 14.5 L53 18 L58 24 L62 33 L69 42 L76 50 L84 62 L92 71 L100 77 V100 H0Z" className="fill-forest" />
      <path d="M50 14.5 L53 18 L58 24 L62 33 L69 42 L76 50 L84 62 L92 71 L100 77 V100 H62 L66 82 L58 68 L62 55 L54 43 L57 33 L51 25Z" className="fill-night" opacity="0.6" />
      <path d={curve(1, summit)} fill="none" className="stroke-white" opacity="0.4" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path d={curve(summit, last)} fill="none" className="stroke-forest" opacity="0.6" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {level > 1 && <path d={curve(1, level)} fill="none" className="stroke-sun" strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}
