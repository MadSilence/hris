"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowDown01Icon,
  ArrowExpandIcon,
  DragDropVerticalIcon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import {
  CanvasBar,
  CanvasMinimap,
  CanvasToolButton,
  CanvasToolRail,
  CanvasToolRailDivider,
  CanvasZoom,
} from "@/components/ui/Canvas";
import { cn } from "@/lib/cn";

import { MAX_ZOOM, MIN_ZOOM } from "@/components/modules/organization/orgChart/hooks/useCanvasView";
import { pathTo, type Box } from "@/components/modules/organization/orgChart/layout/orgLayout";
import { minimapCovers } from "@/components/modules/organization/orgChart/minimapCovers";
import { minimapMark, nearestCard, overlaps } from "@/components/modules/organization/orgChart/utils/chartFit";

import type { ChartContent } from "./chartContent";
import { isInside, type ChartCanvas } from "./useChartCanvas";
import { useChartHand, type Drag } from "./useChartHand";
import type { ChartPlace } from "./useChartPlace";
import { useHint } from "@/components/modules/hints";

/** A press on the minimap's same card within this long is the same press, still moving. */
const MINIMAP_REPEAT_MS = 400;
/** Cards this far outside the screen are still drawn, so a pan does not show them arriving. */
const CULL_MARGIN = 240;
/** The minimap's mark when no card is on screen. */
const NOWHERE: Box = { x: 0, y: 0, w: 0, h: 0 };

type Props = {
  content: ChartContent;
  place: ChartPlace;
  canvas: ChartCanvas;
  /** The chart can be drawn; until then `instead` stands on the canvas. */
  drawn: boolean;
  instead: React.ReactNode;
  /** The row of tools at the top: hidden where the chart has nothing to offer them for. */
  hasTools: boolean;
  /** The choice of the view, first in the row. */
  chooser: React.ReactNode;
  /** The view is still being read, so the row says nothing about editing yet. */
  waiting: boolean;
};

export function OrgChartCanvas({ content, place, canvas, drawn, instead, hasTools, chooser, waiting }: Props) {
  const t = useTranslations("organization");
  const { view, tools } = canvas;
  const { editing } = content;
  const [isEditing, setIsEditing] = useState(false);
  useEffect(() => {
    if (!editing.allowed) setIsEditing(false);
  }, [editing.allowed]);

  const hand = useChartHand({ canvas, place, editing, isEditing });
  const { drag } = hand;
  const minimapAway = useMinimapAway(canvas, place.pickedId);

  return (
    <div
      ref={hand.canvasRef}
      aria-label={t("orgChart.canvas")}
      role="application"
      onPointerDown={hand.onPointerDown}
      onPointerMove={hand.onPointerMove}
      onPointerUp={hand.onPointerUp}
      onPointerCancel={hand.onPointerCancel}
      className={cn(
        "dot-canvas @container relative mt-4 min-h-0 flex-1 touch-none overflow-hidden select-none",
        drag ? (drag.allowed ? "cursor-grabbing" : "cursor-not-allowed") : "cursor-default",
      )}
      style={
        {
          "--dot-step": `${16 * view.view.k}px`,
          "--dot-x": `${view.view.x}px`,
          "--dot-y": `${view.view.y}px`,
        } as React.CSSProperties
      }
    >
      {drawn ? (
        <>
          <ChartWorld content={content} place={place} canvas={canvas} isEditing={isEditing} drag={drag} />
          <ChartRail
            content={content}
            place={place}
            canvas={canvas}
            isEditing={isEditing}
            onEdit={() => setIsEditing((on) => !on)}
          />
          {content.footer}
          {drag && editing.place.shownFor(drag.id) ? (
            <div
              ref={hand.dropPlace}
              data-drop-place
              data-over={(drag.overPlace && drag.allowed) || undefined}
              className={cn(
                "absolute z-10 flex items-center gap-2 rounded-card border border-dashed font-medium",
                editing.place.className,
                drag.overPlace && drag.allowed
                  ? "border-accent-ring bg-accent-subtle text-accent"
                  : editing.place.idleClassName,
              )}
            >
              <Icon icon={editing.place.icon} size={editing.place.iconSize} />
              {editing.place.label}
            </div>
          ) : null}
          {minimapAway ? null : <ChartMinimap content={content} place={place} canvas={canvas} />}
          <CanvasZoom
            className="absolute right-6 bottom-6 z-10"
            value={t("orgChart.zoom.value", { value: Math.round(view.view.k * 100) })}
            zoomOutLabel={t("orgChart.zoom.out")}
            zoomInLabel={t("orgChart.zoom.in")}
            onZoomOut={() => view.zoomStep(-1)}
            onZoomIn={() => view.zoomStep(1)}
            canZoomOut={view.view.k > MIN_ZOOM + 1e-6}
            canZoomIn={view.view.k < MAX_ZOOM - 1e-6}
          />
        </>
      ) : (
        instead
      )}

      {hasTools ? (
        <div
          ref={tools}
          className="pointer-events-none absolute top-6 right-6 left-22 z-10 flex flex-wrap items-start gap-2 *:pointer-events-auto"
        >
          {chooser}
          {isEditing && !waiting ? (
            // Between its neighbours where there is room for it, else on a line of its own under them.
            <div className="pointer-events-none! order-last flex min-w-0 basis-full justify-center *:pointer-events-auto @min-[960px]:order-none @min-[960px]:flex-1">
              <CanvasBar
                icon={<Icon icon={DragDropVerticalIcon} size="sm" />}
                title={editing.title}
                line={editing.hint}
                action={
                  <Button type="button" size="sm" data-canvas-control onClick={() => setIsEditing(false)}>
                    {t("orgChart.edit.done")}
                  </Button>
                }
              />
            </div>
          ) : null}
          {content.tool ? <div className="ml-auto">{content.tool}</div> : null}
        </div>
      ) : null}
    </div>
  );
}

/** The lines, the group and the cards, under the camera. */
function ChartWorld({
  content,
  place,
  canvas,
  isEditing,
  drag,
}: Pick<Props, "content" | "place" | "canvas"> & { isEditing: boolean; drag: Drag | null }) {
  const t = useTranslations("organization");
  const { editing, lit } = content;
  const { pickedId, found, setPickedHeight, setPickedMeasured } = place;
  const { view, layout, nodes, collapsed, accentPath, toggle } = canvas;

  // The open card's height as it really is.
  const pickedObserver = useRef<ResizeObserver | null>(null);
  const pickedRef = useCallback(
    (el: HTMLDivElement | null) => {
      pickedObserver.current?.disconnect();
      if (!el) return;
      const read = () => {
        setPickedHeight((h) => (Math.abs(h - el.offsetHeight) > 0.5 ? el.offsetHeight : h));
        setPickedMeasured(true);
      };
      read();
      if (typeof ResizeObserver !== "undefined") {
        pickedObserver.current = new ResizeObserver(read);
        pickedObserver.current.observe(el);
      }
    },
    [setPickedHeight, setPickedMeasured],
  );

  const cull = {
    x: view.visible.x - CULL_MARGIN,
    y: view.visible.y - CULL_MARGIN,
    w: view.visible.w + 2 * CULL_MARGIN,
    h: view.visible.h + 2 * CULL_MARGIN,
  };
  const dragged = drag ? content.dragged(drag.id) : null;
  const words = drag?.targetId && !drag.noParent && drag.allowed ? editing.words?.(drag.id, drag.targetId) : null;

  const lookOf = (id: string) => {
    if (id === pickedId) return "picked";
    if (drag?.id === id) return "ghost";
    if (drag?.targetId === id && drag.allowed) return editing.targetLook;
    return lit?.cards.has(id) || found === id ? "lit" : "default";
  };

  return (
    <div
      className={cn(
        "absolute top-0 left-0 origin-top-left",
        view.animated && !drag && "transition-transform duration-300 ease-out",
      )}
      style={{ transform: `translate(${view.view.x}px, ${view.view.y}px) scale(${view.view.k})` }}
    >
      <svg aria-hidden className="absolute top-0 left-0 overflow-visible" width={1} height={1}>
        {layout.connectors.map((c) => (
          <path
            key={`${c.from}-${c.to}`}
            d={c.d}
            fill="none"
            strokeWidth={1.5}
            className="stroke-strong"
          />
        ))}
        {layout.connectors
          .filter((c) => accentPath.has(c.from) && accentPath.has(c.to))
          .map((c) => (
            <path
              key={`a-${c.from}-${c.to}`}
              d={c.d}
              fill="none"
              strokeWidth={2}
              className="stroke-accent"
            />
          ))}
      </svg>

      {layout.group ? (
        <div
          className={cn(
            "absolute rounded-card border border-dashed",
            drag?.noParent && !drag.overPlace && drag.allowed
              ? "border-[1.5px] border-accent-ring bg-accent-subtle"
              : "border-strong",
          )}
          style={{
            left: layout.group.x,
            top: layout.group.y,
            width: layout.group.w,
            height: layout.group.h,
          }}
        >
          <span className="absolute top-2.5 left-3 text-hint font-semibold text-secondary">
            {t("orgChart.noManagerGroup", { count: layout.group.count })}
          </span>
        </div>
      ) : null}

      {[...layout.boxes].map(([id, box]) => {
        if (id !== pickedId && !overlaps(box, cull)) return null;
        const isPicked = id === pickedId;
        const children = nodes.get(id)?.children.length ?? 0;
        const grip = isEditing && editing.movable(id);
        return (
          <div
            key={id}
            ref={isPicked ? pickedRef : undefined}
            data-card-id={id}
            className={cn(
              "absolute",
              grip && !isPicked && "cursor-grab",
              lit !== null && !lit.cards.has(id) && !isPicked && !drag && "opacity-40",
            )}
            style={{
              left: box.x,
              top: box.y,
              width: box.w,
              height: isPicked ? undefined : box.h,
            }}
          >
            {content.card(id, {
              look: lookOf(id),
              picked: isPicked,
              grip,
              fold:
                children > 0
                  ? { count: content.foldCount(id, children), folded: collapsed.has(id), onToggle: () => toggle(id) }
                  : undefined,
            })}
          </div>
        );
      })}

      {words && drag?.targetId ? <DropWords box={layout.boxes.get(drag.targetId)}>{words}</DropWords> : null}

      {drag && dragged ? (
        <div
          className="pointer-events-none absolute z-20"
          style={{
            left: drag.x,
            top: drag.y,
            width: layout.boxes.get(drag.id)?.w,
            height: layout.boxes.get(drag.id)?.h,
          }}
        >
          {dragged}
        </div>
      ) : null}
    </div>
  );
}

function ChartRail({
  content,
  place,
  canvas,
  isEditing,
  onEdit,
}: Pick<Props, "content" | "place" | "canvas"> & { isEditing: boolean; onEdit: () => void }) {
  const t = useTranslations("organization");
  const { topId } = canvas;

  // Two levels, not the whole company shrunk to dots: the branch pills and the minimap hold the rest.
  const fitTwoLevels = () => {
    place.setOpen(new Set(topId ? [topId] : []));
    place.pick(null);
    place.setPending({ kind: "fit" });
  };

  const editHint = useHint("change-manager", content.by === "people" && content.editing.allowed && !isEditing);

  return (
    <CanvasToolRail label={t("orgChart.rail.label")} className="absolute top-6 left-6 z-10">
      {content.finder}
      <CanvasToolButton label={t("orgChart.rail.fit")} onClick={fitTwoLevels}>
        <Icon icon={ArrowExpandIcon} size="md" />
      </CanvasToolButton>
      {content.editing.allowed ? (
        <>
          <CanvasToolRailDivider />
          <CanvasToolButton label={content.editing.toolLabel} pressed={isEditing} onClick={onEdit}>
            <span {...editHint} className="contents">
              <Icon icon={PencilEdit02Icon} size="md" />
            </span>
          </CanvasToolButton>
        </>
      ) : null}
    </CanvasToolRail>
  );
}

function ChartMinimap({ content, place, canvas }: Pick<Props, "content" | "place" | "canvas">) {
  const t = useTranslations("organization");
  const { view, layout, wholeLayout, collapsed } = canvas;
  // A drag across the minimap passes over the same card many times; it is opened once.
  const lastGoneTo = useRef<{ id: string; at: number } | null>(null);

  if ((collapsed.size === 0 && isInside(layout.bounds, view.visible)) || layout.boxes.size === 0) return null;

  const goTo = (id: string) => {
    const now = Date.now();
    const last = lastGoneTo.current;
    lastGoneTo.current = { id, at: now };
    if (last && last.id === id && now - last.at < MINIMAP_REPEAT_MS) return;
    place.unfold(pathTo(content.trees, id).slice(0, -1));
    place.setPending({ kind: "centre", id });
  };

  return (
    <CanvasMinimap
      label={t("orgChart.minimap")}
      className="absolute right-6 bottom-19 z-10"
      bounds={wholeLayout.bounds}
      blocks={[...wholeLayout.boxes.values()]}
      view={
        wholeLayout === layout
          ? view.visible
          : (minimapMark(layout.boxes, wholeLayout.boxes, view.visible) ?? NOWHERE)
      }
      onCentre={(x, y) => {
        if (wholeLayout === layout) {
          const { k } = view.view;
          view.setView({ x: view.size.w / 2 - x * k, y: view.size.h / 2 - y * k, k });
          return;
        }
        const id = nearestCard(wholeLayout.boxes, x, y);
        if (id) goTo(id);
      }}
    />
  );
}

/**
 * Once the minimap lies over an open card it stays away until that card closes: coming and going with every pan would
 * blink, and it would vanish under the pointer that drags it.
 */
function useMinimapAway({ view, layout }: ChartCanvas, pickedId: string | null): boolean {
  const [awayFor, setAwayFor] = useState<string | null>(null);
  const box = pickedId ? layout.boxes.get(pickedId) : undefined;
  if (awayFor !== null && awayFor !== pickedId) setAwayFor(null);
  else if (pickedId && awayFor === null && box && view.size.w > 0 && minimapCovers(box, view.view, view.size)) {
    setAwayFor(pickedId);
  }
  return awayFor !== null;
}

/** Above the card a department is held over: what letting go does. */
function DropWords({ box, children }: { box: Box | undefined; children: React.ReactNode }) {
  if (!box) return null;
  return (
    <span
      className="pointer-events-none absolute z-20 flex h-6 -translate-x-1/2 -translate-y-full items-center gap-1.5 rounded-pill bg-card px-3 text-hint font-semibold whitespace-nowrap text-accent-text shadow-card"
      style={{ left: box.x + box.w / 2, top: box.y - 8 }}
    >
      <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5" />
      {children}
    </span>
  );
}
