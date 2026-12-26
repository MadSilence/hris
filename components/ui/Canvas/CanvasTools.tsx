"use client";

import * as React from "react";
import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";

/*
 * What floats on a canvas: the tool rail on the left, the zoom card and the minimap at the bottom right, a bar at the
 * top centre. Each is a card over the dots, so the canvas stays the reader's while they are there.
 */

export function CanvasToolRail({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "flex w-13 flex-col gap-2 rounded-card border border-divider bg-card p-1.5 shadow-raised",
        className,
      )}
    >
      {children}
    </nav>
  );
}

export function CanvasToolRailDivider() {
  return <span aria-hidden className="mx-1 h-px bg-divider" />;
}

/** The name of a canvas control, to its right: the button's own label, and a second line only where one is given. */
export function CanvasLabelTip({
  label,
  hint,
  side = "right",
  children,
}: {
  label: string;
  hint?: string;
  side?: "right" | "top" | "left" | "bottom";
  children: React.ReactElement;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side={side}
        sideOffset={8}
        className={cn(
          "flex max-w-none flex-col justify-center rounded-control text-label whitespace-nowrap text-primary",
          hint ? "px-3 py-2" : "h-8 items-center px-2.5 py-0",
        )}
      >
        {label}
        {hint && <span className="text-hint text-secondary">{hint}</span>}
      </TooltipContent>
    </Tooltip>
  );
}

/** A rail button: 40 square, named by a tooltip to its right. */
export function CanvasToolButton({
  label,
  hint,
  pressed,
  onClick,
  children,
}: {
  label: string;
  hint?: string;
  pressed?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <CanvasLabelTip label={label} hint={hint}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
        className={cn(
          "flex size-10 items-center justify-center rounded-control transition-colors",
          pressed ? "bg-mist text-primary" : "text-secondary hover:bg-subtle hover:text-primary",
        )}
      >
        {children}
      </button>
    </CanvasLabelTip>
  );
}

/** − value +. The value is the caller's words ("100%"). */
export function CanvasZoom({
  value,
  zoomOutLabel,
  zoomInLabel,
  onZoomOut,
  onZoomIn,
  canZoomOut = true,
  canZoomIn = true,
  className,
}: {
  value: string;
  zoomOutLabel: string;
  zoomInLabel: string;
  onZoomOut: () => void;
  onZoomIn: () => void;
  canZoomOut?: boolean;
  canZoomIn?: boolean;
  className?: string;
}) {
  const step = "flex size-8 items-center justify-center rounded-control text-secondary hover:bg-subtle hover:text-primary disabled:text-disabled disabled:hover:bg-transparent";
  return (
    <div className={cn("flex gap-1 rounded-canvas-tool border border-divider bg-card p-1 shadow-popover", className)}>
      <CanvasLabelTip label={zoomOutLabel} side="top">
        <button type="button" aria-label={zoomOutLabel} onClick={onZoomOut} disabled={!canZoomOut} className={step}>
          <Icon icon={MinusSignIcon} size="sm" />
        </button>
      </CanvasLabelTip>
      <span aria-live="polite" className="flex w-12 items-center justify-center text-hint text-secondary tabular-nums">
        {value}
      </span>
      <CanvasLabelTip label={zoomInLabel} side="top">
        <button type="button" aria-label={zoomInLabel} onClick={onZoomIn} disabled={!canZoomIn} className={step}>
          <Icon icon={PlusSignIcon} size="sm" />
        </button>
      </CanvasLabelTip>
    </div>
  );
}

export type MinimapRect = { x: number; y: number; w: number; h: number };

/**
 * The whole drawing in 208 × 128: every card a grey block, the part on screen an accent frame. Pressing a point
 * centres the view there.
 */
export function CanvasMinimap({
  label,
  bounds,
  blocks,
  view,
  onCentre,
  className,
}: {
  label: string;
  bounds: MinimapRect;
  blocks: MinimapRect[];
  view: MinimapRect;
  onCentre: (x: number, y: number) => void;
  className?: string;
}) {
  const W = 208;
  const H = 128;
  const PAD = 8;
  const scale = Math.min((W - 2 * PAD) / Math.max(bounds.w, 1), (H - 2 * PAD) / Math.max(bounds.h, 1));
  const ox = (W - bounds.w * scale) / 2 - bounds.x * scale;
  const oy = (H - bounds.h * scale) / 2 - bounds.y * scale;
  const toWorld = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - r.left - ox) / scale, (e.clientY - r.top - oy) / scale] as const;
  };
  return (
    <svg
      role="img"
      aria-label={label}
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      className={cn("rounded-canvas-tool border border-divider bg-card shadow-popover", className)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onCentre(...toWorld(e));
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) onCentre(...toWorld(e));
      }}
    >
      {blocks.map((b, i) => (
        <rect
          key={i}
          x={ox + b.x * scale}
          y={oy + b.y * scale}
          width={Math.max(b.w * scale, 1)}
          height={Math.max(b.h * scale, 1)}
          rx={2}
          className="fill-canvas-dot"
        />
      ))}
      <rect
        x={ox + view.x * scale}
        y={oy + view.y * scale}
        width={view.w * scale}
        height={view.h * scale}
        rx={4}
        strokeWidth={1.5}
        className="fill-accent/6 stroke-accent"
      />
    </svg>
  );
}

/** A bar over the canvas: an icon, a bold title and a line, one action. */
export function CanvasBar({
  icon,
  title,
  line,
  action,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  line: string;
  action: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex min-h-12 min-w-0 items-center gap-3 rounded-canvas-bar border border-divider bg-card py-1.5 pr-2 pl-4 shadow-popover",
        className,
      )}
    >
      <span className="flex flex-none text-accent">{icon}</span>
      <span className="min-w-0 text-body text-secondary">
        <b className="font-semibold text-primary">{title}</b> {line}
      </span>
      <span className="flex flex-none">{action}</span>
    </div>
  );
}
