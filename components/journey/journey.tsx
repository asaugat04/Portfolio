"use client";

import clsx from "clsx";
import { ArrowDown, ArrowUp } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SceneBoundary } from "@/components/ui/scene-boundary";
import { routes } from "@/config/routes";
import type { Stop } from "@/lib/journey/build";
import { useTheme } from "@/lib/theme/use-theme";
import { MountainMark } from "./mountain-mark";

const JourneyScene = dynamic(() => import("./journey-scene"), { ssr: false });

const stillQuery = "(prefers-reduced-motion: reduce)";
const useReducedMotion = () =>
  useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(stillQuery);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(stillQuery).matches,
    () => false,
  );

// Asking for a real context here would cost as much as starting the scene. SceneBoundary handles a refusal.
const supportsWebGl = () => "WebGL2RenderingContext" in window;

/**
 * The career as a climb: a camp for every past job, and the summit for now. The buttons below reach every stop
 * without the 3D scene, so a keyboard, a screen reader or a browser without WebGL misses nothing.
 */
export function Journey({ stops }: { stops: Stop[] }) {
  const { theme, setTheme } = useTheme();
  const still = useReducedMotion();
  const labelRef = useRef<HTMLDivElement>(null);
  const [stop, setStop] = useState(Math.max(0, stops.length - 1));
  const [chosen, setChosen] = useState<number | null>(null);
  const [canRender, setCanRender] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);

  useEffect(() => {
    const start = () => (supportsWebGl() ? setCanRender(true) : setHasFailed(true));
    // The page is readable first. The scene loads when the browser has nothing better to do.
    if ("requestIdleCallback" in window) {
      const handle = requestIdleCallback(start, { timeout: 1500 });
      return () => cancelIdleCallback(handle);
    }
    const handle = setTimeout(start, 300);
    return () => clearTimeout(handle);
  }, []);

  const goTo = useCallback((next: number) => {
    setStop(next);
    setChosen(null);
  }, []);
  const choose = useCallback((job: number) => {
    setStop(stops.length - 1);
    setChosen(job);
  }, [stops.length]);
  const markPlayed = useCallback(() => setHasPlayed(true), []);
  const markReady = useCallback(() => setIsReady(true), []);
  const showDrawing = useCallback(() => {
    setIsReady(false);
    setCanRender(false);
    setHasFailed(true);
  }, []);

  const current = stops[stop];
  const isFirst = stop === 0;
  const isLast = stop >= stops.length - 1;

  return (
    <div>
      {/* Never taller than the screen, so a phone held sideways shows all of it. */}
      <div className="relative mx-auto aspect-square max-w-[calc(100svh-7rem)] sm:aspect-[5/4] sm:max-w-[calc((100svh-9rem)*1.25)] floats:max-w-[calc((100svh-15rem)*1.25)]">
        <div className={clsx("absolute inset-0 transition-opacity duration-700", isReady && "opacity-0")}>
          {/* Blurred, it is only a hint of what comes, so the change to the real scene is soft. */}
          <div className={clsx("size-full transition-[filter] duration-500", !hasFailed && "blur-md sm:blur-lg")}><MountainMark /></div>
        </div>
        {canRender && (
          <SceneBoundary onError={showDrawing}>
            <div className={clsx("absolute -inset-x-[4%] inset-y-0 transition-opacity duration-500", isReady ? "opacity-100" : "opacity-0")}>
              <div aria-hidden="true" className="absolute inset-0">
                <JourneyScene stops={stops} stop={stop} chosen={chosen} theme={theme} still={still} labelRef={labelRef} onStop={goTo} onChoose={choose} onTheme={setTheme} onPlay={markPlayed} onReady={markReady} onLost={showDrawing} />
              </div>
              {current && (
                <div ref={labelRef} className="pointer-events-none absolute top-0 left-0 hidden w-max max-w-[20rem] rounded-key bg-on-field px-4 py-2.5 text-small leading-snug text-field opacity-0 transition-opacity duration-200 floats:block">
                  <StopText stop={current} chosen={chosen} />
                </div>
              )}
            </div>
          </SceneBoundary>
        )}
      </div>

      {current && (
        <div className="flex min-h-18 items-center justify-center gap-4 text-small text-field-mute">
          {stops.length > 1 && <StepButton label="Earlier job" isOff={isFirst} onClick={() => goTo(stop - 1)}><ArrowDown aria-hidden="true" size={20} /></StepButton>}
          {/* One width, so the buttons stay under the finger however long a job title is. */}
          <div className="min-w-0 max-w-68 flex-1 text-center">
            {/* Where the label has no room to float, the words stand here. */}
            <div className={clsx("grid items-center text-on-field", isReady && "floats:hidden")}>
              {/* The other stops are there unseen, so the tallest one sets the height for all. */}
              {stops.map((item, index) => (
                <div key={index} className={clsx("[grid-area:1/1]", index !== stop && "invisible floats:hidden")}>
                  <StopText stop={item} chosen={index === stop ? chosen : null} />
                </div>
              ))}
            </div>
            {/* Gone after the first try. It keeps its room, so nothing jumps. */}
            {isReady && <p className={clsx("mt-1 text-xs transition-opacity duration-500 floats:mt-0", hasPlayed && "opacity-0")} aria-hidden="true">Drag the climber or the {theme === "dark" ? "moon" : "sun"}</p>}
          </div>
          {stops.length > 1 && <StepButton label="Later job" isOff={isLast} onClick={() => goTo(stop + 1)}><ArrowUp aria-hidden="true" size={20} /></StepButton>}
          <p role="status" className="sr-only">{describe(current, chosen)}</p>
        </div>
      )}
    </div>
  );
}

/** Stays focusable at the end of the trail, so a keyboard user does not lose their place. */
function StepButton({ label, isOff, onClick, children }: { label: string; isOff: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} aria-disabled={isOff} onClick={isOff ? undefined : onClick} className="keycap size-12 shrink-0 p-0 [--cap:#e3e3e3] [--legend:#121212] aria-disabled:opacity-45 dark:[--cap:#303030] dark:[--legend:#f4f4f4]">
      {children}
    </button>
  );
}

const jobsOf = (stop: Stop, chosen: number | null) => (stop.kind === "summit" && chosen !== null ? stop.jobs.slice(chosen, chosen + 1) : stop.jobs);

const describe = (stop: Stop, chosen: number | null) =>
  stop.kind === "older"
    ? `Where it started: ${stop.more} earlier jobs`
    : [...jobsOf(stop, chosen).map((job) => `${job.role}, ${job.company}, ${job.period}`), ...(chosen === null && stop.more > 0 ? [`and ${stop.more} more`] : [])].join(". ");

function StopText({ stop, chosen }: { stop: Stop; chosen: number | null }) {
  if (stop.kind === "older") {
    return (
      <>
        <p className="font-semibold">Where it started</p>
        <Link href={`${routes.about}#experience`} className="inline-block py-1 underline underline-offset-4">See {stop.more} earlier jobs</Link>
      </>
    );
  }
  const jobs = jobsOf(stop, chosen);
  if (jobs.length > 1) {
    // One line each, so the list never covers the summit. Pressing a flag shows that job in full.
    return (
      <ul>
        {jobs.map((job) => (
          <li key={job.id} className="truncate"><span className="font-semibold">{job.role}</span>, {job.company}</li>
        ))}
        {stop.more > 0 && <li>and {stop.more} more</li>}
      </ul>
    );
  }
  return (
    <ul>
      {jobs.map((job) => (
        <li key={job.id}>
          <span className="block font-semibold">{job.role}</span>
          <span className="block">{job.company}</span>
          <span className="block opacity-75">{job.period}</span>
        </li>
      ))}
    </ul>
  );
}
