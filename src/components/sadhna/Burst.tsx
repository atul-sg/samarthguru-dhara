/** The sunburst behind the number of a level that leads to an Enlightenment. */
const POINTS = Array.from({ length: 32 }, (_, i) => {
  const r = i % 2 ? 38 : 50;
  const a = (i * Math.PI) / 16;
  return `${(50 + r * Math.sin(a)).toFixed(1)},${(50 - r * Math.cos(a)).toFixed(1)}`;
}).join(" ");

export default function Burst({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <polygon points={POINTS} />
    </svg>
  );
}
