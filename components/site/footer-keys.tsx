"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/config/site";

type Key = { x: number; y: number; glow: number; limit: number };
type Wave = { x: number; y: number; startedAt: number };

const cap = [24, 24, 24];
const skirt = "#000000";
const lit = [1, 3, 5].map((start) => parseInt(siteConfig.brandColor.slice(start, start + 2), 16));
/** Keys under words stay dim enough to read over. */
const dimLimit = 0.22;
const reach = 150;
const waveSpeed = 0.75;
const waveWidth = 80;

const mix = (amount: number) => `rgb(${cap.map((from, index) => Math.round(from + (lit[index] - from) * amount)).join(" ")})`;

/** A floor of keys behind the footer. They sink and light up under the pointer, and a press sends a wave. Decoration only. */
export function FooterKeys() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const area = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !area || !context) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let keys: Key[] = [];
    let size = 0;
    let waves: Wave[] = [];
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    const layOut = () => {
      const { width, height, left, top } = area.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio, 3);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const columns = Math.max(6, Math.round(width / 68));
      size = width / columns;
      const words = [...area.querySelectorAll("[data-over-keys]")].map((element) => element.getBoundingClientRect());
      keys = Array.from({ length: columns * Math.ceil(height / size) }, (_, index) => {
        const x = (index % columns) * size;
        const y = Math.floor(index / columns) * size;
        const isUnderWords = words.some(
          (box) => x + size > box.left - left && x < box.right - left && y + size > box.top - top && y < box.bottom - top,
        );
        return { x, y, glow: 0, limit: isUnderWords ? dimLimit : 1 };
      });
      wake();
    };

    const draw = (now: number) => {
      frame = 0;
      const { width, height } = area.getBoundingClientRect();
      waves = waves.filter((wave) => (now - wave.startedAt) * waveSpeed < Math.hypot(width, height) + waveWidth);
      context.clearRect(0, 0, width, height);
      let isMoving = waves.length > 0;
      const gap = size * 0.07;
      const face = size - gap * 2;
      for (const key of keys) {
        const x = key.x + size / 2;
        const y = key.y + size / 2;
        let target = pointer ? Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / reach) : 0;
        for (const wave of waves) {
          const distance = Math.hypot(x - wave.x, y - wave.y);
          const offset = Math.abs(distance - (now - wave.startedAt) * waveSpeed);
          target = Math.max(target, (1 - offset / waveWidth) * Math.max(0.25, 1 - distance / 900));
        }
        // Quick to light, slow to fade, so the pointer leaves a trail.
        key.glow += (target - key.glow) * (still.matches ? 1 : target > key.glow ? 0.35 : 0.07);
        if (Math.abs(target - key.glow) > 0.004) isMoving = true;
        else key.glow = target;
        const travel = size * 0.09;
        const sink = key.glow * travel;
        context.fillStyle = skirt;
        context.beginPath();
        context.roundRect(key.x + gap, key.y + gap + sink, face, face - sink, size * 0.16);
        context.fill();
        context.fillStyle = mix(Math.min(key.glow, key.limit));
        context.beginPath();
        context.roundRect(key.x + gap, key.y + gap + sink, face, face - travel, size * 0.16);
        context.fill();
      }
      if (isMoving) wake();
    };
    const wake = () => {
      frame ||= requestAnimationFrame(draw);
    };

    const place = (event: PointerEvent) => {
      const box = area.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const onMove = (event: PointerEvent) => {
      pointer = place(event);
      wake();
    };
    const onLeave = () => {
      pointer = null;
      wake();
    };
    const sendWave = (from: { x: number; y: number }) => {
      if (still.matches) return;
      waves.push({ ...from, startedAt: performance.now() });
      wake();
    };
    const onPress = (event: PointerEvent) => sendWave(place(event));

    // One wave the first time the footer is seen, to show that the floor moves.
    const greeting = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        greeting.disconnect();
        sendWave({ x: 0, y: area.clientHeight });
      },
      { threshold: 0.35 },
    );
    greeting.observe(area);
    const resize = new ResizeObserver(layOut);
    resize.observe(area);
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    area.addEventListener("pointercancel", onLeave);
    area.addEventListener("pointerdown", onPress);
    return () => {
      cancelAnimationFrame(frame);
      greeting.disconnect();
      resize.disconnect();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      area.removeEventListener("pointercancel", onLeave);
      area.removeEventListener("pointerdown", onPress);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full print:hidden" />;
}
