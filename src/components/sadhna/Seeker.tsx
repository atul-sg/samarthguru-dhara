/** The seated seeker. One more ring of light opens around them at every stage of the path. */
export default function Seeker({
  stage,
  className = "",
  tone = "text-forest",
  grow = false,
}: {
  stage: number;
  className?: string;
  tone?: string;
  /** Crop to the outermost ring, so that the drawing itself gets bigger with every stage. */
  grow?: boolean;
}) {
  const r = 19 + stage * 7;
  const rings = Array.from({ length: stage }, (_, i) => 25 + i * 7);
  return (
    <svg
      viewBox={grow ? `${70 - r} ${70 - r} ${r * 2} ${r * 2}` : "0 0 140 140"}
      width={grow ? r * 3.4 : undefined}
      className={className}
      aria-hidden="true"
    >
      <circle cx="70" cy="70" r={18 + stage * 7} className="fill-sun transition-all duration-700" opacity={0.12 + stage * 0.05} />
      {rings.map((r, i) => (
        <circle key={r} cx="70" cy="70" r={r} fill="none" className="stroke-gold" strokeWidth={1.6} opacity={1 - i * 0.12} />
      ))}
      <g className={`fill-current ${tone}`}>
        <circle cx="70" cy="54" r="7" />
        <path d="M70 62c-8 0-12 4-13 11l-3 11c-.6 2.4 2 3.4 3.4 1.6L62 79l-.5 7h17l-.5-7 4.6 6.6c1.4 1.8 4 .8 3.4-1.6l-3-11c-1-7-5-11-13-11z" />
        <path d="M70 84c-10 0-22 2-24 6.5-1.4 3.5 3 5 8 4.5 6-.6 11-2 16-2s10 1.4 16 2c5 .5 9.4-1 8-4.5C92 86 80 84 70 84z" />
      </g>
      <circle cx="70" cy="74" r={1.6 + stage * 0.5} className="fill-sun" />
    </svg>
  );
}
