import { MIN_ZOOM } from "@/components/modules/organization/orgChart/hooks/useCanvasView";
import type { Box } from "@/components/modules/organization/orgChart/layout/orgLayout";

export type CanvasView = { x: number; y: number; k: number };

/**
 * The chart as it opens: the first level centred, the top person `top` below the canvas's top edge, at 100 % unless
 * the first level needs less to fit. Null until both sides of the canvas are known — the canvas is measured a side at
 * a time, and a zoom worked out against a height of 0 lands on the floor.
 */
export function openingView(
  first: Box,
  topY: number,
  canvas: { w: number; h: number },
  { top, padding }: { top: number; padding: number },
): CanvasView | null {
  if (canvas.w === 0 || canvas.h === 0) return null;
  const k = Math.max(
    MIN_ZOOM,
    Math.min(1, (canvas.w - 2 * padding) / Math.max(first.w, 1), (canvas.h - top - padding) / Math.max(first.h, 1)),
  );
  return { x: canvas.w / 2 - (first.x + first.w / 2) * k, y: top - topY * k, k };
}
