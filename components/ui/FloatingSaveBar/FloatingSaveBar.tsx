"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { cn } from "@/lib/cn";
import { standsStill } from "@/lib/motion";

/**
 * Holds what floats at the bottom of the window while the page scrolls under it. It takes no room of its own, so it
 * has to be the last child of a column that fills the page's width and height: `mt-auto` keeps it at the page's foot
 * when the page is short, and its sides are the page's margins.
 */
export const FloatingBarDock: React.FC<{ children: React.ReactNode; className?: string; ref?: React.Ref<HTMLDivElement> }> = ({ children, className, ref }) => (
  <div ref={ref} className={cn("sticky bottom-(--page-padding-y) z-10 mt-auto h-0", className)}>{children}</div>
);

const LEAVES_MS = 180;

/** The bar's last look: the page takes the bar away at once, and a copy of it sinks in its place. */
const useLeaves = () => {
  const bar = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const here = bar.current;
    return () => {
      if (!here?.isConnected || standsStill()) return;
      const copy = here.cloneNode(true) as HTMLElement;
      copy.inert = true;
      copy.setAttribute("aria-hidden", "true");
      copy.dataset.leaving = "true";
      here.after(copy);
      // Still there: nothing left, the effect only ran again.
      queueMicrotask(() => here.isConnected && copy.remove());
      window.setTimeout(() => copy.remove(), LEAVES_MS);
    };
  }, []);
  return bar;
};

type FloatingSaveBarProps = {
  /** Fields that differ from what was loaded; with none the bar says only Cancel and Save. */
  changeCount: number;
  isSaving: boolean;
  /** What the server said when the save was refused. The draft stays, so it can be fixed. */
  error?: string | null;
  onCancel: () => void;
  onSave: () => void;
  /** What a screen reader calls the region. */
  label: string;
  /** Lays the bar out under the page's card where the card is not in the middle of the page. */
  frame?: (bar: React.ReactNode) => React.ReactNode;
};

/** The save bar of a long page: under the page's card, over the page, which blurs below the bar's middle. */
export const FloatingSaveBar: React.FC<FloatingSaveBarProps> = ({
  changeCount,
  isSaving,
  error,
  onCancel,
  onSave,
  label,
  frame,
}) => {
  const t = useTranslations("common");
  const dock = useLeaves();
  const bar = (
    <div
      role="region"
      data-slot="save-bar"
      aria-label={label}
      className="pointer-events-auto flex min-h-14 max-w-full items-center gap-2 rounded-canvas-bar border border-divider bg-card px-2.5 py-2 shadow-dialog"
    >
      <Button type="button" variant="ghost" className="font-normal text-secondary" onClick={onCancel} disabled={isSaving}>
        {t("actions.cancel")}
      </Button>
      {error && (
        <span role="alert" className="min-w-0 pl-2 text-body text-danger-text">
          {error}
        </span>
      )}
      {changeCount > 0 && (
        <span className="shrink-0 pr-1 pl-2 text-body font-medium text-secondary">
          {t("saveBar.changes", { count: changeCount })}
        </span>
      )}
      <Button type="button" className="rounded-popover" data-pressed={isSaving || undefined} onClick={onSave} loading={isSaving} loadingLabel={<span className="sr-only">{t("actions.saving")}</span>}>
        {t("actions.save")}
      </Button>
    </div>
  );

  return (
    <FloatingBarDock ref={dock}>
      <div
        aria-hidden
        data-slot="save-bar-blur"
        className={cn(
          "pointer-events-none absolute -inset-x-(--page-padding-narrow) -bottom-(--page-padding-y) h-14 xl:-inset-x-(--page-padding)",
          "bg-[color-mix(in_srgb,var(--surface-page)_72%,transparent)] backdrop-blur-[16px]",
          "[mask-image:linear-gradient(to_bottom,transparent,black_60%)]",
        )}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-[calc(28px-var(--page-padding-y))]">
        {frame ? frame(bar) : <div className="flex justify-center">{bar}</div>}
      </div>
    </FloatingBarDock>
  );
};
