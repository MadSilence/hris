"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import type { HomeWidgetSize } from "@/models/home";
import type { ReportDefinition, ReportResult } from "@/api/modules/reports/dto";
import { useAccess } from "@/components/auth/useAccess";
import { noDataReason, reportHasNothing, useNoDataBody } from "@/components/modules/reports/card";
import type { ReportCardActions } from "@/components/modules/reports/card";
import { seesReports, useHomeReports } from "./homeReports";
import { reportSizesOf, ReportWidgetView, type ReportWidgetBody } from "./ReportWidget";
import { firstReportSize } from "./reportWidgets";

/** A widget's true size on Home's grid at its widest. */
const WIDGET_BOX: Record<HomeWidgetSize, string> = {
  S: "h-[160px] w-[254px]",
  M: "h-[344px] w-[254px]",
  L: "h-[344px] w-[532px]",
};

/**
 * Add to Home: every size this report has, side by side, drawn as it will look; one is picked. A report with one size
 * still opens it, showing that one.
 */
export const AddToHomeDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  period: string;
  sizes: HomeWidgetSize[];
  body: ReportWidgetBody;
  onAdd: (size: HomeWidgetSize) => void;
}> = ({ open, onOpenChange, name, period, sizes, body, onAdd }) => {
  const t = useTranslations("home.reportWidget");
  const [picked, setPicked] = React.useState<HomeWidgetSize>(firstReportSize(sizes));

  React.useEffect(() => {
    if (open) setPicked(firstReportSize(sizes));
    // The sizes are read again only as the window opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        className={cn("max-h-[calc(100dvh-4rem)] gap-5 overflow-y-auto rounded-simple-dialog bg-card p-8", sizes.length > 2 ? "sm:max-w-[1240px]" : "sm:max-w-[960px]")}
      >
        <DialogHeader>
          <DialogTitle>{t("dialog.title")}</DialogTitle>
          <DialogDescription>{t("dialog.line", { name })}</DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label={t("dialog.sizes")} className="flex items-end justify-center gap-10 overflow-x-auto rounded-card bg-subtle p-10">
          {sizes.map((size) => {
            const on = size === picked;
            return (
              <button
                key={size}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setPicked(size)}
                className="flex shrink-0 flex-col items-center gap-4 rounded-report text-left outline-none focus-visible:shadow-focus"
              >
                <span
                  className={cn(
                    "pointer-events-none block rounded-report p-1.5 ring-2 transition-shadow",
                    on ? "ring-accent" : "ring-transparent",
                  )}
                >
                  <span className={cn("block", WIDGET_BOX[size])} aria-hidden>
                    <ReportWidgetView name={name} period={period} size={size} body={body} preview />
                  </span>
                </span>
                <span className={cn("flex items-center gap-1.5 text-label", on ? "text-accent-text" : "text-secondary")}>
                  {on ? <Icon icon={Tick02Icon} size="sm" /> : null}
                  {t(`sizes.${size}`)}
                </span>
              </button>
            );
          })}
        </div>
        <DialogFooter className="items-center sm:justify-between">
          <p className="text-hint text-tertiary">{t("dialog.hint")}</p>
          <div className="flex gap-2">
            <DialogCancel onClick={() => onOpenChange(false)}>
              {t("dialog.cancel")}
            </DialogCancel>
            <Button
              type="button"
              glyph="add"
              onClick={() => {
                onAdd(picked);
                onOpenChange(false);
              }}
            >
              {t("dialog.add")}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

/**
 * Add to Home and Remove from Home for a report's ⋯ menu, with the size window. The report's own run draws the
 * previews; a reader who may not have reports on Home gets neither item.
 */
export const useReportOnHome = (
  reportId: string,
  report: { name: string; period: string; definition: ReportDefinition | null; result: ReportResult | undefined },
) => {
  const { access } = useAccess();
  const home = useHomeReports();
  const [open, setOpen] = React.useState(false);
  const allowed = seesReports(access) && home.ready;
  const onHome = home.isOnHome(reportId);
  const sizes = reportSizesOf(report.definition, report.result) ?? (["S", "M", "L"] as HomeWidgetSize[]);
  const noDataBody = useNoDataBody();
  const empty = report.definition ? noDataBody(noDataReason(report.definition), "PEOPLE") : null;
  const body: ReportWidgetBody =
    report.definition && report.result
      ? reportHasNothing(report.definition, report.result)
        ? { state: "noData", title: empty?.title, line: empty?.reason }
        : { state: "chart", definition: report.definition, result: report.result }
      : { state: "loading" };

  const actions: Pick<ReportCardActions, "onHome" | "onAddToHome" | "onRemoveFromHome"> = allowed
    ? { onHome, onAddToHome: () => setOpen(true), onRemoveFromHome: () => home.remove(reportId) }
    : {};

  const dialog = (
    <AddToHomeDialog
      open={open}
      onOpenChange={setOpen}
      name={report.name}
      period={report.period}
      sizes={sizes}
      body={body}
      onAdd={(size) => home.add(reportId, size)}
    />
  );
  return { actions, dialog };
};
