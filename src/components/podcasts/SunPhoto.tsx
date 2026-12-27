import { PHOTOS } from "@/lib/site";

/** A sound wave bent into the rays of a sun, around the photo in the header. */
const RAYS = Array.from({ length: 90 }, (_, i) => {
  const height = 8 + 40 * Math.abs(Math.sin(i * 0.42) * Math.cos(i * 0.14 + 0.5));
  return { angle: i * 4, height: Math.round(height) };
});

function SunWave() {
  return (
    <svg viewBox="-250 -250 500 500" aria-hidden className="absolute inset-0 h-full w-full animate-[spin_180s_linear_infinite] text-sun motion-reduce:animate-none">
      {RAYS.map(({ angle, height }) => (
        <rect key={angle} x={-2} y={-194 - height} width={4} height={height} rx={2} fill="currentColor" transform={`rotate(${angle})`} />
      ))}
    </svg>
  );
}

/** Samarthguru at the microphone, inside the sun of sound waves. For dark backgrounds. */
export default function SunPhoto({ className = "" }: { className?: string }) {
  return (
    <div className={`relative aspect-square w-full ${className}`}>
      <SunWave />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={PHOTOS.guruSmiling}
        alt="Samarthguru Siddharth Aulia speaking into a microphone"
        loading="lazy"
        className="absolute inset-[14%] h-[72%] w-[72%] rounded-full object-cover object-[46%_50%]"
      />
    </div>
  );
}
