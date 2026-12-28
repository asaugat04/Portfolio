const layers = [
  { delay: "0s", offset: 0 },
  { delay: "-2s", offset: 47 },
  { delay: "-4s", offset: 94 },
];
const starsPerLayer = 47;

/** Spreads the stars evenly without looking like a grid. The same on every render, so nothing jumps. */
const spread = (index: number, step: number) => `${(((index + 1) * step) % 1) * 100}%`;

/** The night sky behind the hero, for the dark theme only. */
export function Stars() {
  return (
    <svg aria-hidden="true" className="absolute inset-0 -z-10 hidden size-full dark:block print:hidden">
      {layers.map(({ delay, offset }) => (
        <g key={offset} className="twinkle" style={{ animationDelay: delay }}>
          {Array.from({ length: starsPerLayer }, (_, index) => {
            const star = index + offset;
            const isBright = star % 11 === 0;
            return <circle key={star} cx={spread(star, 0.754877666)} cy={spread(star, 0.569840291)} r={isBright ? 1.5 : 0.6 + (star % 4) * 0.15} fill={star % 23 === 0 ? "var(--brand)" : "#ffffff"} opacity={isBright ? 0.95 : 0.6} />;
          })}
        </g>
      ))}
    </svg>
  );
}
