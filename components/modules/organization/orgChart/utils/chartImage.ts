import type { Box } from "@/components/modules/organization/orgChart/layout/orgLayout";
import { initialsOf } from "@/components/modules/organization/orgChart/components/CardParts";

export type ImageCard = { box: Box; title: string; lines: string[]; accent: boolean };

export type ImageScene = {
  /** The part of the world on screen: the image is exactly that. */
  area: Box;
  /** Screen pixels per world unit, as the reader sees it. */
  zoom: number;
  cards: ImageCard[];
  connectors: { d: string; accent: boolean }[];
  group: Box | null;
  groupLabel: string | null;
};

/** A colour role as the page resolves it now, the company's accent and the dark theme included. */
const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const roundRect = (ctx: CanvasRenderingContext2D, b: Box, r: number) => {
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, r);
};

const fit = (ctx: CanvasRenderingContext2D, text: string, room: number) => {
  if (ctx.measureText(text).width <= room) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(`${s}…`).width > room) s = s.slice(0, -1);
  return `${s}…`;
};

/**
 * Draws what is on screen into a PNG, in the browser: the cards as the chart shows them, initials in place of photos
 * (a photo from another origin would taint the canvas and refuse the export).
 */
export async function drawChartImage(scene: ImageScene): Promise<Blob> {
  const ratio = Math.max(2, Math.ceil(window.devicePixelRatio || 1));
  const scale = scene.zoom * ratio;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(scene.area.w * scale));
  canvas.height = Math.max(1, Math.round(scene.area.h * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No 2D canvas");

  const colours = {
    canvas: token("--surface-canvas"),
    card: token("--surface-card"),
    divider: token("--border-divider"),
    strong: token("--border-strong"),
    primary: token("--text-primary"),
    secondary: token("--text-secondary"),
    tertiary: token("--text-tertiary"),
    accent: token("--accent"),
    mist: token("--surface-mist"),
  };

  ctx.fillStyle = colours.canvas;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, -scene.area.x * scale, -scene.area.y * scale);

  if (scene.group) {
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = colours.strong;
    ctx.lineWidth = 1;
    roundRect(ctx, scene.group, 16);
    ctx.stroke();
    ctx.restore();
    if (scene.groupLabel) {
      ctx.fillStyle = colours.secondary;
      ctx.font = "600 12px Inter, system-ui, sans-serif";
      ctx.textBaseline = "middle";
      ctx.fillText(scene.groupLabel, scene.group.x + 12, scene.group.y + 18);
    }
  }

  for (const c of scene.connectors) {
    ctx.strokeStyle = c.accent ? colours.accent : colours.strong;
    ctx.lineWidth = c.accent ? 2 : 1.5;
    ctx.stroke(new Path2D(c.d));
  }

  for (const card of scene.cards) {
    const b = card.box;
    ctx.fillStyle = colours.card;
    roundRect(ctx, b, 16);
    ctx.fill();
    ctx.strokeStyle = card.accent ? colours.accent : colours.divider;
    ctx.lineWidth = card.accent ? 1.5 : 1;
    ctx.stroke();

    const cx = b.x + 16 + 16;
    const cy = b.y + 16 + 16;
    ctx.fillStyle = colours.mist;
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colours.secondary;
    ctx.font = "600 12px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initialsOf(card.title), cx, cy);

    ctx.textAlign = "left";
    ctx.fillStyle = colours.primary;
    ctx.font = "600 15px Inter, system-ui, sans-serif";
    const textLeft = b.x + 16 + 32 + 10;
    ctx.fillText(fit(ctx, card.title, b.x + b.w - 16 - textLeft), textLeft, cy);

    let y = b.y + 16 + 32 + 8 + 9;
    card.lines.forEach((line, i) => {
      if (!line) return;
      ctx.fillStyle = i === 0 ? colours.secondary : colours.tertiary;
      ctx.font = i === 0 ? "400 13px Inter, system-ui, sans-serif" : "400 12px Inter, system-ui, sans-serif";
      ctx.fillText(fit(ctx, line, b.w - 32), b.x + 16, y);
      y += i === 0 ? 22 : 20;
    });
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The image could not be made"))), "image/png"),
  );
}

export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
