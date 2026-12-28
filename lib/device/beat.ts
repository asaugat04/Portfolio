import { deviceConfig } from "@/config/site";

/** Which keys are lit. The device plays them from left to right, top to bottom, and starts again. */
export type Pattern = readonly boolean[];

export const emptyPattern: Pattern = Array.from({ length: deviceConfig.keys }, () => false);

/** Played once when the page opens, so people see that the keys do something. */
export const introPattern: Pattern = emptyPattern.map((_, index) => index % 4 === 0 || index === 5);

export const toggleKey = (pattern: Pattern, key: number): Pattern => pattern.map((isOn, index) => (index === key ? !isOn : isOn));

export const nextStep = (step: number) => (step + 1) % deviceConfig.keys;

/** Two keys to a beat. */
export const stepMs = (beatsPerMinute: number) => 30_000 / beatsPerMinute;

/** Turns a place on the slider, from 0 to 1, into a speed the slider can stop at. */
export function tempoAt(position: number) {
  const { min, max, step } = deviceConfig.tempo;
  const inside = Math.min(1, Math.max(0, position));
  return min + Math.round((inside * (max - min)) / step) * step;
}

export const tempoPosition = (beatsPerMinute: number) =>
  (beatsPerMinute - deviceConfig.tempo.min) / (deviceConfig.tempo.max - deviceConfig.tempo.min);
