import { CanvasTexture, SRGBColorSpace } from "three";

const fontFamily = () =>
  getComputedStyle(document.documentElement).getPropertyValue("--font-funnel-display").trim() || "sans-serif";

/** Canvas text falls back silently, so the font has to be ready before anything is drawn. */
export const loadLegendFont = () =>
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
