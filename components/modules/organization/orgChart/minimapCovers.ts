import type { Box } from "@/components/modules/organization/orgChart/layout/orgLayout";

/** Where the minimap stands on the canvas: its size and its distance from the right and the bottom edge, in pixels. */
const MAP = { w: 208, h: 128, right: 24, bottom: 76 };

/** Whether the minimap lies over a card. The card is in the chart's units, the canvas and the view in pixels. */
export const minimapCovers = (
  card: Box,
  view: { x: number; y: number; k: number },
  canvas: { w: number; h: number },
): boolean => {
  const left = canvas.w - MAP.right - MAP.w;
  const top = canvas.h - MAP.bottom - MAP.h;
  return (
    card.x * view.k + view.x < left + MAP.w &&
    (card.x + card.w) * view.k + view.x > left &&
    card.y * view.k + view.y < top + MAP.h &&
    (card.y + card.h) * view.k + view.y > top
  );
};
