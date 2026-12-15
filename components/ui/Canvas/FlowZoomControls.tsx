"use client";

import { FitToScreenIcon, MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { Panel, useReactFlow, useStore } from "@xyflow/react";
import { useTranslations } from "next-intl";

import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/*
 * Zoom in, out and fit for a React Flow canvas, drawn with our icons: the library's own `<Controls>` brings its own
 * glyphs. Must sit inside `<ReactFlow>`.
 */
export function FlowZoomControls({ className }: { className?: string }) {
  const t = useTranslations("common");
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const canZoomIn = useStore((s) => s.transform[2] < s.maxZoom - 1e-6);
  const canZoomOut = useStore((s) => s.transform[2] > s.minZoom + 1e-6);
  const step =
    "flex size-8 items-center justify-center rounded-control text-secondary hover:bg-subtle hover:text-primary disabled:text-disabled disabled:hover:bg-transparent";
  return (
    <Panel
      position="bottom-left"
      aria-label={t("flow.controls")}
      className={cn("flex flex-col gap-1 rounded-control border border-divider bg-card p-1 shadow-card", className)}
    >
      <button type="button" aria-label={t("flow.zoomIn")} onClick={() => zoomIn()} disabled={!canZoomIn} className={step}>
        <Icon icon={PlusSignIcon} size="sm" />
      </button>
      <button type="button" aria-label={t("flow.zoomOut")} onClick={() => zoomOut()} disabled={!canZoomOut} className={step}>
        <Icon icon={MinusSignIcon} size="sm" />
      </button>
      <button type="button" aria-label={t("flow.fitView")} onClick={() => fitView()} className={step}>
        <Icon icon={FitToScreenIcon} size="sm" />
      </button>
    </Panel>
  );
}
