import { CanvasTexture, SRGBColorSpace } from "three";
import { siteConfig } from "@/config/site";

const fontFamily = () =>
  getComputedStyle(document.documentElement).getPropertyValue("--font-funnel-display").trim() || "sans-serif";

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

export type ScreenText = { title: string; line: string };

export const screenTexture = ({ title, line }: ScreenText) =>
  draw(768, 384, (context) => {
    context.fillStyle = "#0b0b0b";
    context.fillRect(0, 0, 768, 384);
    context.fillStyle = siteConfig.brandColor;
    context.font = `800 96px ${fontFamily()}`;
    context.fillText(fitText(context, title, 672), 48, 172);
    context.fillStyle = "#f4f4f4";
    context.font = `500 50px ${fontFamily()}`;
    context.fillText(fitText(context, line, 672), 48, 262);
  });
