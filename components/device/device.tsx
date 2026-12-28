"use client";

import clsx from "clsx";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { routes } from "@/config/routes";
import type { DeviceKey } from "@/lib/content/device";
import { useTheme } from "@/lib/theme/use-theme";
import { SceneBoundary } from "./scene-boundary";
import { loadDeviceFont } from "./textures";

const DeviceScene = dynamic(() => import("./device-scene"), { ssr: false });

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
 * The buttons below are the real control. They are drawn as a flat device, and the 3D scene covers
 * them once it has loaded. Without WebGL, or before it loads, the flat device works on its own, and
 * keyboard and screen reader users always use these buttons.
 */
export function Device({ keys, name, role }: { keys: DeviceKey[]; name: string; role: string }) {
  const { theme, toggleTheme } = useTheme();
  const still = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [canRender, setCanRender] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const start = () => {
      if (supportsWebGl()) loadDeviceFont().then(() => !cancelled && setCanRender(true));
    };
    // The page is readable first. The scene loads when the browser has nothing better to do.
    if ("requestIdleCallback" in window) {
      const handle = requestIdleCallback(start, { timeout: 1500 });
      return () => {
        cancelled = true;
        cancelIdleCallback(handle);
      };
    }
    const handle = setTimeout(start, 300);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, []);

  const press = useCallback((index: number) => setActiveIndex((current) => (current === index ? null : index)), []);
  const markReady = useCallback(() => setIsReady(true), []);
  const showButtons = useCallback(() => {
    setIsReady(false);
    setCanRender(false);
  }, []);
  const active = activeIndex === null ? null : keys[activeIndex];

  if (keys.length === 0) return null;

  return (
    <div>
      {/* Never taller than the screen, so a phone held sideways shows all of it. */}
      <div className="relative mx-auto aspect-[6/5] max-w-[calc((100svh-7rem)*1.2)] sm:aspect-[4/3] sm:max-w-[calc((100svh-7rem)*1.33)]">
        <div className={clsx("absolute inset-0 grid place-items-center", isReady && "opacity-0")}>
          <div role="group" aria-label="Skills. Press one to see the projects that use it." className="grid w-[62%] max-w-80 grid-cols-3 gap-2.5 rounded-screen bg-[#0d0d0d] p-3">
            {keys.map((item, index) => (
              <button
                key={item.name}
                type="button"
                aria-pressed={index === activeIndex}
                aria-label={item.name}
                onClick={() => press(index)}
                onFocus={(event) => setFocusedIndex(event.currentTarget.matches(":focus-visible") ? index : null)}
                onBlur={() => setFocusedIndex(null)}
                className="aspect-square rounded-key bg-[#f4f4f4] text-[clamp(0.6875rem,3.8vw,1.0625rem)] font-bold text-on-brand aria-pressed:bg-brand"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        {canRender && (
          <SceneBoundary onError={showButtons}>
            <div aria-hidden="true" className={clsx("absolute -inset-x-[4%] inset-y-0 transition-opacity duration-300", isReady ? "opacity-100" : "opacity-0")}>
              <DeviceScene
                keys={keys}
                activeIndex={activeIndex}
                focusedIndex={focusedIndex}
                idle={{ title: name, line: role }}
                theme={theme}
                still={still}
                onPress={press}
                onKnob={toggleTheme}
                onReady={markReady}
                onLost={showButtons}
              />
            </div>
          </SceneBoundary>
        )}
      </div>

      <div role="status" className="min-h-18 text-center text-small text-field-mute">
        {active ? <Readout item={active} /> : <p>Press a key to see where I used it.{isReady && " Turn the knob to change the lights."}</p>}
      </div>
    </div>
  );
}

function Readout({ item }: { item: DeviceKey }) {
  if (item.projects.length === 0) return <p>I use {item.name} day to day. No project here lists it yet.</p>;
  return (
    <>
      <p>
        {item.name} is in {item.projects.length === 1 ? "one project" : `${item.projects.length} projects`}
      </p>
      <ul className="flex flex-wrap justify-center gap-x-4">
        {item.projects.map((project) => (
          <li key={project.slug}>
            <Link href={routes.project(project.slug)} className="inline-block py-3 font-semibold text-on-field underline underline-offset-4 hover:decoration-2">
              {project.title}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
