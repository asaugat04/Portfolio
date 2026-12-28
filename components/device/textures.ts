import { CanvasTexture, SRGBColorSpace } from "three";
import { deviceConfig, siteConfig } from "@/config/site";
import type { DeviceKey } from "@/lib/content/device";

const fontFamily = () =>
  getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "sans-serif";

/** Canvas text falls back silently, so the font has to be ready before anything is drawn. */
export const loadDeviceFont = () =>
  Promise.all(["800", "500"].map((weight) => document.fonts.load(`${weight} 64px ${fontFamily()}`))).then(() => undefined);

function draw(width: number, height: number, paint: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) paint(context);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export const legendTexture = (label: string, color: string) =>
  draw(256, 256, (context) => {
    context.fillStyle = color;
    context.textAlign = "center";
    context.textBaseline = "middle";
    const size = label.length <= 2 ? 124 : label.length <= 3 ? 102 : label.length === 4 ? 84 : 70;
    context.font = `800 ${size}px ${fontFamily()}`;
    context.fillText(label, 128, 136, 232);
  });

function fitText(context: CanvasRenderingContext2D, value: string, max: number) {
  if (context.measureText(value).width <= max) return value;
  let short = value;
  while (short && context.measureText(`${short}…`).width > max) short = short.slice(0, -1);
  return `${short.trimEnd()}…`;
}

export const screenTexture = (active: DeviceKey | null, idle: { title: string; line: string }) =>
  draw(768, 480, (context) => {
    context.fillStyle = "#101214";
    context.fillRect(0, 0, 768, 480);
    context.fillStyle = siteConfig.brandColor;
    context.textBaseline = "alphabetic";
    context.font = `800 92px ${fontFamily()}`;
    context.fillText(fitText(context, active?.name ?? idle.title, 672), 48, 134);

    context.fillStyle = "#f4f5f5";
    context.font = `500 46px ${fontFamily()}`;
    const shown = active?.projects.slice(0, deviceConfig.maxProjectsOnScreen) ?? [];
    const rest = (active?.projects.length ?? 0) - shown.length;
    const lines = active
      ? shown.length
        ? [...shown.map((project) => project.title), ...(rest > 0 ? [`and ${rest} more`] : [])]
        : ["Used day to day"]
      : [idle.line];
    lines.forEach((line, index) => context.fillText(fitText(context, line, 672), 48, 228 + index * 64));
  });
