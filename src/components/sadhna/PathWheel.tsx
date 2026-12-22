import Seeker from "./Seeker";

const PATH = [
  "Right view", "Right intention", "Right speech", "Right action",
  "Right livelihood", "Right effort", "Right mindfulness", "Right concentration",
];

/** How far the eight are from the centre, in % of the wheel's width. */
const RADIUS = 36.5;

const at = (i: number, r: number) => {
  const a = (i * Math.PI) / 4;
  return [50 + r * Math.sin(a), 50 - r * Math.cos(a)].map((n) => Number(n.toFixed(2)));
};

/** The Buddha's Eightfold path as the eight-spoked wheel, with a seeker seated at its hub. */
export default function PathWheel({ className = "" }: { className?: string }) {
  return (
    <div className={`relative aspect-square ${className}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <circle cx="50" cy="50" r={RADIUS} className="fill-cream stroke-sun" strokeWidth="1.6" />
        {PATH.map((name, i) => {
          const [x, y] = at(i, RADIUS);
          return <line key={name} x1="50" y1="50" x2={x} y2={y} className="stroke-sun" strokeWidth="1" />;
        })}
        <circle cx="50" cy="50" r="15" className="fill-white stroke-sun" strokeWidth="1.6" />
      </svg>
      <Seeker stage={1} grow className="absolute left-[37%] top-[37%] h-[26%] w-[26%]" />
      <ul>
        {PATH.map((name, i) => {
          const [x, y] = at(i, RADIUS);
          return (
            <li
              key={name}
              style={{ left: `${x}%`, top: `${y}%` }}
              className="absolute grid aspect-square w-[26.5%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-forest text-center font-head text-[0.7rem] font-bold leading-tight text-white sm:text-[0.92rem]"
            >
              <span className="w-min">{name}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
