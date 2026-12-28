export type Window = { count: number; windowStart: number };
export type Limits = { windowMs: number; max: number };

const isExpired = (window: Window, now: number, limits: Limits) => now - window.windowStart >= limits.windowMs;

export function canSend(window: Window | null, now: number, limits: Limits) {
  return !window || isExpired(window, now, limits) || window.count < limits.max;
}

/** Records one message. Throws when the window is already full. */
export function recordSend(window: Window | null, now: number, limits: Limits): Window {
  if (!canSend(window, now, limits)) throw new RangeError("Too many messages");
  if (!window || isExpired(window, now, limits)) return { count: 1, windowStart: now };
  return { count: window.count + 1, windowStart: window.windowStart };
}
