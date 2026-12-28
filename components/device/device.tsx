"use client";

import clsx from "clsx";
import { Volume2, VolumeX } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { deviceConfig } from "@/config/site";
import { emptyPattern, introPattern, nextStep, stepMs, toggleKey } from "@/lib/device/beat";
import { createSynth, type Synth } from "@/lib/device/synth";
import { useTheme } from "@/lib/theme/use-theme";
import { SceneBoundary } from "./scene-boundary";
import { loadDeviceFont, type ScreenText } from "./textures";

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

/** Any link with `data-screen-title` shows its words on the device while it is pointed at or focused. */
function useLinkText() {
  const [text, setText] = useState<ScreenText | null>(null);
  useEffect(() => {
    const read = (event: Event) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-screen-title]") : null;
      setText((current) => {
        const title = link?.dataset.screenTitle;
        if (!title) return null;
        return current?.title === title ? current : { title, line: link.dataset.screenLine ?? "" };
      });
    };
    document.addEventListener("pointerover", read);
    document.addEventListener("focusin", read);
    return () => {
      document.removeEventListener("pointerover", read);
      document.removeEventListener("focusin", read);
    };
  }, []);
  return text;
}

/** True while the element is on screen and the tab is in front. Nothing plays to an empty room. */
function useIsWatched(box: React.RefObject<HTMLElement | null>) {
  const [isWatched, setIsWatched] = useState(false);
  useEffect(() => {
    if (!box.current) return;
    let isOnScreen = false;
    const update = () => setIsWatched(isOnScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      isOnScreen = entry.isIntersecting;
      update();
    });
    observer.observe(box.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [box]);
  return isWatched;
}

/**
 * A small beat machine. The flat controls below are the real ones, and the 3D scene covers them once
 * it has loaded. Without WebGL they work on their own, and keyboard and screen reader users always use them.
 */
export function Device({ idle }: { idle: ScreenText }) {
  const { theme, toggleTheme } = useTheme();
  const still = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const isWatched = useIsWatched(box);
  const linkText = useLinkText();
  const synth = useRef<Synth | null>(null);

  const [pattern, setPattern] = useState(emptyPattern);
  const [isIntro, setIsIntro] = useState(false);
  const [tempo, setTempo] = useState<number>(deviceConfig.tempo.initial);
  const [step, setStep] = useState(-1);
  const [hasSound, setHasSound] = useState(false);
  const [focus, setFocus] = useState<number | "tempo" | null>(null);
  const [canRender, setCanRender] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const count = pattern.filter(Boolean).length;
  // Someone who asked for less motion gets a loop only when they ask to hear one.
  const isPlaying = count > 0 && isWatched && (!still || hasSound);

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

  // ponytail: a plain timer, which can drift a few milliseconds. Schedule ahead on the audio clock if it ever has to be exact.
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => setStep(nextStep), stepMs(tempo));
    return () => clearInterval(timer);
  }, [isPlaying, tempo]);

  useEffect(() => {
    if (isPlaying && hasSound && pattern[step]) synth.current?.play(step);
    // Only a new step makes a sound, not a change to the pattern.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => () => synth.current?.close(), []);

  useEffect(() => {
    if (!isIntro) return;
    const timer = setTimeout(() => {
      setPattern(emptyPattern);
      setIsIntro(false);
    }, stepMs(deviceConfig.tempo.initial) * (deviceConfig.keys + 1));
    return () => clearTimeout(timer);
  }, [isIntro]);

  const press = useCallback((key: number) => {
    // The first press ends the introduction and starts from an empty pad.
    setPattern((current) => toggleKey(isIntro ? emptyPattern : current, key));
    setIsIntro(false);
  }, [isIntro]);

  const markReady = useCallback(() => {
    setIsReady(true);
    if (window.matchMedia(stillQuery).matches) return;
    setPattern((current) => {
      if (current.some(Boolean)) return current;
      setIsIntro(true);
      return introPattern;
    });
  }, []);

  const showFlat = useCallback(() => {
    setIsReady(false);
    setCanRender(false);
  }, []);

  function toggleSound() {
    if (hasSound) synth.current?.pause();
    else {
      synth.current ??= createSynth();
      synth.current.resume();
    }
    setHasSound(!hasSound);
  }

  const focusProps = (target: number | "tempo") => ({
    onFocus: (event: React.FocusEvent) => setFocus(event.currentTarget.matches(":focus-visible") ? target : null),
    onBlur: () => setFocus(null),
  });

  const shownStep = isPlaying ? step : -1;

  return (
    <div ref={box}>
      {/* Never taller than the screen, so a phone held sideways shows all of it. */}
      <div className="relative mx-auto aspect-[6/5] max-w-[calc((100svh-7rem)*1.2)] sm:aspect-[4/3] sm:max-w-[calc((100svh-7rem)*1.33)]">
        <div className={clsx("absolute inset-0 grid place-items-center", isReady && "opacity-0")}>
          <div role="group" aria-label="Beat machine" className="w-[62%] max-w-80 rounded-screen bg-[#0d0d0d] p-3">
            <div className="grid grid-cols-3 gap-2.5">
              {pattern.map((isOn, index) => (
                <button
                  key={index}
                  type="button"
                  aria-pressed={isOn}
                  aria-label={`Key ${index + 1}`}
                  onClick={() => press(index)}
                  {...focusProps(index)}
                  className={clsx("aspect-square rounded-key bg-[#f4f4f4] transition-transform aria-pressed:bg-brand", isOn && index === shownStep && "scale-110")}
                />
              ))}
            </div>
            <input
              type="range"
              aria-label="Speed"
              aria-valuetext={`${tempo} beats a minute`}
              min={deviceConfig.tempo.min}
              max={deviceConfig.tempo.max}
              step={deviceConfig.tempo.step}
              value={tempo}
              onChange={(event) => setTempo(Number(event.target.value))}
              {...focusProps("tempo")}
              className="mt-3 block h-11 w-full accent-brand"
            />
          </div>
        </div>
        {canRender && (
          <SceneBoundary onError={showFlat}>
            <div aria-hidden="true" className={clsx("absolute -inset-x-[4%] inset-y-0 transition-opacity duration-300", isReady ? "opacity-100" : "opacity-0")}>
              <DeviceScene
                pattern={pattern}
                step={shownStep}
                tempo={tempo}
                focus={focus}
                text={linkText ?? (count > 0 ? null : idle)}
                theme={theme}
                still={still}
                onPress={press}
                onTempo={setTempo}
                onKnob={toggleTheme}
                onReady={markReady}
                onLost={showFlat}
              />
            </div>
          </SceneBoundary>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-5 text-small text-field-mute">
        <p>{count > 0 && !isIntro ? `${tempo} beats a minute` : "Press a few keys to make a beat."}</p>
        <button type="button" aria-pressed={hasSound} onClick={toggleSound} className="flex min-h-11 items-center gap-2 font-semibold text-on-field underline-offset-4 hover:underline">
          {hasSound ? <Volume2 aria-hidden="true" size={20} /> : <VolumeX aria-hidden="true" size={20} />}
          Sound
        </button>
        {count > 0 && !isIntro && (
          <button type="button" onClick={() => setPattern(emptyPattern)} className="min-h-11 font-semibold text-on-field underline-offset-4 hover:underline">
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
