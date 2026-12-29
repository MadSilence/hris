"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { contains } from "@/components/modules/organization/orgChart/utils/chartFit";
import { wheelZoomFactor } from "@/components/modules/organization/orgChart/utils/wheelZoom";

import type { ChartEditing } from "./chartContent";
import type { ChartCanvas } from "./useChartCanvas";
import type { ChartPlace } from "./useChartPlace";

/** A press that moves less than this is a click, not a drag. */
const DRAG_THRESHOLD = 4;

export type Drag = {
  id: string;
  /** The pointer's offset from the card's top left, in world units. */
  dx: number;
  dy: number;
  x: number;
  y: number;
  targetId: string | null;
  /** Over a place with nobody above it rather than a card. */
  noParent: boolean;
  /** Over the drop place pinned to the viewport, which stays reachable however far the chart is scrolled. */
  overPlace: boolean;
  allowed: boolean;
};

/** The reader's hand on the canvas: pan, wheel, a card carried while editing, and Escape. */
export function useChartHand({
  canvas: { view, layout },
  place: { picked, pickedId, pick },
  editing,
  isEditing,
}: {
  canvas: ChartCanvas;
  place: ChartPlace;
  editing: ChartEditing;
  isEditing: boolean;
}) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const dropPlace = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
  });
  const [canvasEl, setCanvasEl] = useState<HTMLDivElement | null>(null);
  const measureCanvas = view.ref;
  const canvasRef = useCallback(
    (el: HTMLDivElement | null) => {
      measureCanvas(el);
      setCanvasEl(el);
    },
    [measureCanvas],
  );

  // Esc closes the open card; inside the manager search it only leaves the search (the field stops it).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (drag) setDrag(null);
      else if (picked) pick(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picked, drag, pick]);

  // The wheel must be able to refuse the page's own scroll, which React's passive listener cannot.
  useEffect(() => {
    if (!canvasEl) return;
    let controlHeld = false;
    const onControl = (e: KeyboardEvent) => {
      if (e.key === "Control") controlHeld = e.type === "keydown";
    };
    const letGo = () => {
      controlHeld = false;
    };
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest("[data-canvas-scroll]")) return;
      e.preventDefault();
      const v = viewRef.current;
      const r = canvasEl.getBoundingClientRect();
      const factor = wheelZoomFactor(e, controlHeld);
      if (factor !== null) v.zoomBy(factor, { x: e.clientX - r.left, y: e.clientY - r.top });
      else v.panBy(-e.deltaX, -e.deltaY);
    };
    canvasEl.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onControl);
    window.addEventListener("keyup", onControl);
    window.addEventListener("blur", letGo);
    return () => {
      canvasEl.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onControl);
      window.removeEventListener("keyup", onControl);
      window.removeEventListener("blur", letGo);
    };
  }, [canvasEl]);

  const press = useRef<{
    x: number;
    y: number;
    moved: boolean;
    cardId: string | null;
    pointer: number;
  } | null>(null);

  const toWorld = (clientX: number, clientY: number) => {
    const r = canvasEl?.getBoundingClientRect();
    const v = view.view;
    return { x: (clientX - (r?.left ?? 0) - v.x) / v.k, y: (clientY - (r?.top ?? 0) - v.y) / v.k };
  };

  const cardAt = (x: number, y: number, except: string): string | null => {
    for (const [id, b] of layout.boxes) {
      if (id !== except && contains(b, x, y)) return id;
    }
    return null;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest("[data-canvas-control], [data-canvas-card], input, a, nav, [role=listbox]"))
      return;
    const card = target.closest<HTMLElement>("[data-card-id]");
    press.current = {
      x: e.clientX,
      y: e.clientY,
      moved: false,
      cardId: card?.dataset.cardId ?? null,
      pointer: e.pointerId,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    if (!p.moved) {
      p.moved = true;
      e.currentTarget.setPointerCapture(p.pointer);
      if (p.cardId && isEditing && editing.movable(p.cardId)) {
        const box = layout.boxes.get(p.cardId)!;
        const w = toWorld(p.x, p.y);
        setDrag({
          id: p.cardId,
          dx: w.x - box.x,
          dy: w.y - box.y,
          x: box.x,
          y: box.y,
          targetId: null,
          noParent: false,
          overPlace: false,
          allowed: true,
        });
        if (pickedId === p.cardId) pick(null);
        return;
      }
    }
    if (drag) {
      const w = toWorld(e.clientX, e.clientY);
      const rect = dropPlace.current?.getBoundingClientRect();
      const overPlace = Boolean(
        rect && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom,
      );
      const over = overPlace ? null : cardAt(w.x, w.y, drag.id);
      const inGroup = layout.group !== null && contains(layout.group, w.x, w.y);
      const noParent = overPlace || editing.isTop(over, inGroup);
      const allowed = noParent ? editing.canPut(drag.id, null) : over === null || editing.canPut(drag.id, over);
      setDrag({ ...drag, x: w.x - drag.dx, y: w.y - drag.dy, targetId: over, overPlace, noParent, allowed });
    } else {
      view.panBy(e.movementX, e.movementY);
    }
  };

  const onPointerUp = () => {
    const p = press.current;
    press.current = null;
    if (drag) {
      const { id, targetId, noParent, allowed } = drag;
      setDrag(null);
      if (!allowed) return;
      if (noParent) editing.put(id, null);
      else if (targetId) editing.put(id, targetId);
      return;
    }
    if (p && !p.moved && !p.cardId) pick(null);
  };

  const onPointerCancel = () => {
    press.current = null;
    setDrag(null);
  };

  return { canvasRef, dropPlace, drag, onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
}
