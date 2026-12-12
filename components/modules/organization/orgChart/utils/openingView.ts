import type { Box } from "@/components/modules/organization/orgChart/layout/orgLayout";

export type CanvasView = { x: number; y: number; k: number };

/**
 * The chart as it opens: at 100 %, the top person centred across the canvas and `top` below its top edge, the first
 * level under them — a wide level runs past the edges rather than shrinking every card. Null until both sides of the
 * canvas are known: the canvas is measured a side at a time.
 */
export function openingView(topPerson: Box, canvas: { w: number; h: number }, { top }: { top: number }): CanvasView | null {
  if (canvas.w === 0 || canvas.h === 0) return null;
  return { x: canvas.w / 2 - (topPerson.x + topPerson.w / 2), y: top - topPerson.y, k: 1 };
}
