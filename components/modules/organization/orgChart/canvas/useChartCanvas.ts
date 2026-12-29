"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";

import { useCanvasView } from "@/components/modules/organization/orgChart/hooks/useCanvasView";
import {
  boundsOf,
  branchOf,
  layoutForest,
  pathTo,
  type Box,
  type Layout,
  type LayoutTree,
  type Size,
} from "@/components/modules/organization/orgChart/layout/orgLayout";
import { PICKED_W } from "@/components/modules/organization/orgChart/utils/cardSize";
import { fitArea, overlaps } from "@/components/modules/organization/orgChart/utils/chartFit";
import { openingView } from "@/components/modules/organization/orgChart/utils/openingView";
import { waysToTeam } from "@/components/modules/organization/orgChart/utils/teamOnChart";

import type { ChartContent } from "./chartContent";
import type { ChartPlace } from "./useChartPlace";

/** The root's top this far below the canvas's top when the chart opens. */
const OPEN_TOP = 88;
/** Room kept around what a fit shows. */
const FIT_PADDING = 40;
/** Room kept between the row of tools and what a fit shows under it. */
const TOOLS_GAP = 24;

/** The view's cards laid out and the camera over them: how the chart opens, and what an action brings into view. */
export function useChartCanvas(content: ChartContent, place: ChartPlace, ready: boolean) {
  const { by, trees, group, focusId, lit, size: closedSize } = content;
  const {
    open, setOpen, unfold, picked, pickedId, setPicked, pickedHeight, pickedMeasured, setPickedMeasured, pending, setPending,
  } = place;
  const view = useCanvasView();
  /** The row of tools at the top; it is taller while a bar stands under it. */
  const tools = useRef<HTMLDivElement | null>(null);

  const topId = trees[0]?.id ?? null;

  const nodes = useMemo(() => {
    const out = new Map<string, LayoutTree>();
    const walk = (n: LayoutTree) => {
      out.set(n.id, n);
      n.children.forEach(walk);
    };
    trees.forEach(walk);
    return out;
  }, [trees]);

  const collapsed = useMemo(
    () => new Set([...nodes.values()].filter((n) => n.children.length > 0 && !open.has(n.id)).map((n) => n.id)),
    [nodes, open],
  );

  const size = useCallback(
    (id: string): Size => (id === pickedId ? { w: PICKED_W, h: pickedHeight } : closedSize(id)),
    [closedSize, pickedId, pickedHeight],
  );

  const layout: Layout = useMemo(
    () => layoutForest({ trees, group, size, collapsed }),
    [trees, group, size, collapsed],
  );
  // The minimap draws the whole company, every branch open, whatever is folded on screen.
  const wholeLayout: Layout = useMemo(
    () => (collapsed.size === 0 ? layout : layoutForest({ trees, group, size, collapsed: new Set() })),
    [layout, trees, group, size, collapsed],
  );

  /** The cards from the top down to the open one. */
  const accentPath = useMemo(
    () => new Set(pickedId ? pathTo(trees, pickedId) : []),
    [pickedId, trees],
  );

  // The chart opens on the top card and its first level, or on whoever the address names.
  const opened = useRef<string | null>(null);
  useEffect(() => {
    // The person is part of it: a link to somebody else may arrive while the chart is already open.
    const opening = `${by}:${focusId ?? ""}`;
    if (!ready || !topId || opened.current === opening) return;
    const cleared = opened.current?.startsWith(`${by}:`) && !focusId;
    opened.current = opening;
    if (cleared) return;
    const target = focusId && (nodes.has(focusId) || group.includes(focusId)) ? focusId : null;
    setOpen(new Set([topId, ...(target ? pathTo(trees, target).slice(0, -1) : [])]));
    if (target) {
      setPicked({ id: target, changing: false });
      setPickedMeasured(false);
      setPending({ kind: "centre", id: target });
    } else {
      setPicked(null);
      setPending({ kind: "open" });
    }
  }, [ready, topId, by, focusId, nodes, group, trees, setOpen, setPicked, setPickedMeasured, setPending]);

  // Lit cards are opened to once, when they are picked or came with the address; folding after that is the reader's.
  // After the opening above, which would fold them again.
  const openedLit = useRef<string | null>(null);
  useEffect(() => {
    if (!lit) {
      openedLit.current = null;
      return;
    }
    if (!ready || openedLit.current === lit.id) return;
    openedLit.current = lit.id;
    unfold(waysToTeam(trees, lit.cards));
    setPicked(null);
    setPending({ kind: "lit" });
  }, [lit, ready, trees, unfold, setPicked, setPending]);

  // Brings into view what the last action asked for, once the layout has it.
  useLayoutEffect(() => {
    if (!pending || view.size.w === 0) return;
    const boxes = layout.boxes;
    const row = tools.current;
    const under = row ? row.offsetTop + row.offsetHeight + TOOLS_GAP : FIT_PADDING;
    if (pending.kind === "open") {
      const top = topId ? boxes.get(topId) : undefined;
      if (!top) return;
      const opening = openingView(top, view.size, { top: Math.max(OPEN_TOP, under) });
      if (!opening) return;
      view.setView(opening);
    } else if (pending.kind === "fit") {
      const area = fitArea(trees[0], boxes);
      if (!area) return;
      view.fit(area, { padding: FIT_PADDING, top: under });
    } else if (pending.kind === "lit") {
      const cards = [...(lit?.cards ?? [])].map((id) => boxes.get(id)).filter((b): b is Box => Boolean(b));
      if (cards.length > 0) view.fit(boundsOf(cards), { padding: OPEN_TOP, top: Math.max(OPEN_TOP, under), noZoomIn: true });
    } else if (pending.id) {
      const box = boxes.get(pending.id);
      if (!box) return;
      // The open card is laid out at a guessed height until it has been drawn; centred on the guess, it sits high.
      if (pending.kind === "centre" && picked?.id === pending.id && !pickedMeasured) return;
      if (pending.kind === "centre") view.centre(box, pending.zoom);
      else {
        const branch = branchOf(trees, pending.id)
          .map((id) => boxes.get(id))
          .filter((b): b is Box => Boolean(b));
        const area = boundsOf(branch);
        const inView = overlaps(area, view.visible) && isInside(area, view.visible);
        if (!inView) view.fit(area, { padding: FIT_PADDING, top: under, noZoomIn: true });
      }
    }
    setPending(null);
  }, [pending, layout, view, topId, trees, picked, pickedMeasured, lit, setPending]);

  const toggle = useCallback(
    (id: string) => {
      const next = new Set(open);
      if (next.has(id)) next.delete(id);
      else {
        next.add(id);
        setPending({ kind: "branch", id });
      }
      setOpen(next);
    },
    [open, setOpen, setPending],
  );

  return { view, tools, nodes, collapsed, layout, wholeLayout, accentPath, topId, toggle };
}

export type ChartCanvas = ReturnType<typeof useChartCanvas>;

export const isInside = (box: Box, area: Box) =>
  box.x >= area.x && box.y >= area.y && box.x + box.w <= area.x + area.w && box.y + box.h <= area.y + area.h;
