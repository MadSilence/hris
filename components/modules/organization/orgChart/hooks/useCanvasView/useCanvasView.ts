"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { Box } from "@/components/modules/organization/orgChart/layout/orgLayout";

/** Screen = world × k + (x, y). */
export type View = { x: number; y: number; k: number };

export const MIN_ZOOM = 0.2;
export const MAX_ZOOM = 1.75;
export const ZOOM_STEP = 0.25;

const clampZoom = (k: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, k));

/**
 * The pan and zoom of one canvas. `animated` is true for a move the reader did not steer (fit, a branch opened, Find
 * me): the world eases there; a drag or a wheel follows the hand at once.
 */
export function useCanvasView() {
  const [view, setViewState] = useState<View>({ x: 0, y: 0, k: 1 });
  const [animated, setAnimated] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  // Read by handlers that run twice in one frame (a wheel burst): the state would still hold the frame's first value.
  const viewRef = useRef(view);
  const observer = useRef<ResizeObserver | null>(null);

  const ref = useCallback((el: HTMLDivElement | null) => {
    observer.current?.disconnect();
    if (!el) return;
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    read();
    if (typeof ResizeObserver !== "undefined") {
      observer.current = new ResizeObserver(read);
      observer.current.observe(el);
    }
  }, []);
  useEffect(() => () => observer.current?.disconnect(), []);

  const setView = useCallback((next: View, animate = false) => {
    const clamped = { ...next, k: clampZoom(next.k) };
    viewRef.current = clamped;
    setAnimated(animate);
    setViewState(clamped);
  }, []);

  /** Zooms to `k` keeping the screen point (sx, sy) still — the pointer, or the canvas's centre. */
  const zoomTo = useCallback(
    (k: number, at?: { x: number; y: number }, animate = false) => {
      const v = viewRef.current;
      const nk = clampZoom(k);
      const sx = at?.x ?? size.w / 2;
      const sy = at?.y ?? size.h / 2;
      const wx = (sx - v.x) / v.k;
      const wy = (sy - v.y) / v.k;
      setView({ x: sx - wx * nk, y: sy - wy * nk, k: nk }, animate);
    },
    [setView, size],
  );

  /** Multiplies the zoom, from the value the last event left rather than the one last drawn. */
  const zoomBy = useCallback(
    (factor: number, at?: { x: number; y: number }) => zoomTo(viewRef.current.k * factor, at),
    [zoomTo],
  );

  const zoomStep = useCallback(
    (direction: 1 | -1) => {
      const k = viewRef.current.k;
      // From an in-between value (after a fit), the first step lands on the grid of 25 %.
      const steps = k / ZOOM_STEP;
      const next = direction > 0 ? Math.floor(steps + 1e-6) + 1 : Math.ceil(steps - 1e-6) - 1;
      zoomTo(next * ZOOM_STEP, undefined, true);
    },
    [zoomTo],
  );

  /** Shows `box` whole with `padding` around it, `top` above it where something covers the canvas, never above `maxZoom`. */
  const fit = useCallback(
    (box: Box, { padding = 40, top = padding, maxZoom = 1, noZoomIn = false }: { padding?: number; top?: number; maxZoom?: number; noZoomIn?: boolean } = {}) => {
      if (size.w === 0 || size.h === 0) return;
      let k = Math.min((size.w - 2 * padding) / Math.max(box.w, 1), (size.h - top - padding) / Math.max(box.h, 1), maxZoom);
      if (noZoomIn) k = Math.min(k, viewRef.current.k);
      k = clampZoom(k);
      setView({ x: size.w / 2 - (box.x + box.w / 2) * k, y: (top + size.h - padding) / 2 - (box.y + box.h / 2) * k, k }, true);
    },
    [setView, size],
  );

  /** Puts `box`'s centre in the middle of the canvas, at `zoom` when given, else at the current zoom. */
  const centre = useCallback(
    (box: Box, zoom?: number) => {
      const k = clampZoom(zoom ?? viewRef.current.k);
      setView({ x: size.w / 2 - (box.x + box.w / 2) * k, y: size.h / 2 - (box.y + box.h / 2) * k, k }, true);
    },
    [setView, size],
  );

  const panBy = useCallback(
    (dx: number, dy: number) => {
      const v = viewRef.current;
      setView({ ...v, x: v.x + dx, y: v.y + dy });
    },
    [setView],
  );

  /** The part of the world on screen. */
  const visible: Box = { x: -view.x / view.k, y: -view.y / view.k, w: size.w / view.k, h: size.h / view.k };

  return { ref, view, animated, size, visible, setView, zoomTo, zoomBy, zoomStep, fit, centre, panBy };
}
