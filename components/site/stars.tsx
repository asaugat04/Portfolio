import clsx from "clsx";

/** When each layer starts to breathe. */
const delays = ["0s", "-2s", "-4s"];
const starsPerLayer = 47;

/** Spreads the stars evenly without looking like a grid. The same on every render, so nothing jumps. */
const spread = (index: number, step: number) => `${(((index + 1) * step) % 1) * 100}%`;

/** The night sky, for the dark theme only. A short page heading needs `few`, or they crowd together. */
export function Stars({ few = false }: { few?: boolean }) {
  return (
    <svg aria-hidden="true" className="absolute inset-0 -z-10 hidden size-full dark:block print:hidden">
      {delays.map((delay, layer) => (
        <g key={delay} className={clsx("twinkle", few && layer === 2 && "max-sm:hidden")} style={{ animationDelay: delay }}>
          {Array.from({ length: few ? starsPerLayer / 2 : starsPerLayer }, (_, index) => {
            // The layers take turns, so any number of stars covers the sky evenly.
            const star = index * delays.length + layer;
            const isBright = star % 11 === 0;
            return <circle key={star} cx={spread(star, 0.754877666)} cy={spread(star, 0.569840291)} r={isBright ? 1.5 : 0.6 + (star % 4) * 0.15} fill={star % 23 === 0 ? "var(--brand)" : "#ffffff"} opacity={isBright ? 0.95 : 0.6} />;
          })}
        </g>
      ))}
    </svg>
  );
}
