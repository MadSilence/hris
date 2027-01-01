"use client";

import * as React from "react";
import { toast } from "sonner";
import { reasonOf } from "@/lib/errors/errorMessages";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useAccess } from "@/components/auth/useAccess";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { canAccess, type EffectiveAccess } from "@/models/access";
import type { HomeWidgetPlacement, HomeWidgetSize } from "@/models/home";
import { addAt, arrangeHome, removeWidget, toPlacements } from "@/components/modules/home/layout";
import { useHomeReader } from "@/components/modules/home/hooks/useHomeReader";
import { useSaveUserSettings } from "@/components/hooks/useSaveUserSettings";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { availableWidgets, homeRoleOf, type HomeReader, type HomeWidgetDefinition, type HomeWidgetProps } from "../catalogue";
import { ReportWidget } from "./ReportWidget";
import { reportWidgetId, storedReportWidgets } from "./reportWidgets";

/** Whether the reader may have reports on Home at all — the same grant the reports' own reads check. */
export const seesReports = (access: EffectiveAccess | null): boolean => canAccess({ access, resource: "REPORTS.REPORT", action: "VIEW" });

/** One component per report, kept, so a widget is not drawn anew each time Home renders. */
const components = new Map<string, React.FC<HomeWidgetProps>>();

const componentFor = (reportId: string): React.FC<HomeWidgetProps> => {
  let component = components.get(reportId);
  if (!component) {
    const Bound: React.FC<HomeWidgetProps> = ({ size, preview }) => <HomeReportWidget reportId={reportId} size={size} preview={preview} />;
    Bound.displayName = `ReportWidget(${reportId})`;
    component = Bound;
    components.set(reportId, component);
  }
  return component;
};

/**
 * A report as a Home widget. Every size is allowed in the arrangement — which sizes the chart has is known only once
 * it is counted, and the size window and Edit home's row offer only those.
 */
export const reportWidgetDefinition = (reportId: string, size: HomeWidgetSize = "M"): HomeWidgetDefinition => ({
  id: reportWidgetId(reportId),
  titleKey: "widgets.report.title",
  descriptionKey: "widgets.report.description",
  category: "FOR_ME",
  sizes: ["S", "M", "L"],
  defaultSize: size,
  instance: true,
  isAvailable: seesReports,
  Component: componentFor(reportId),
});

/** The report widgets the person has put on Home, for a reader who may see reports. */
export const reportWidgetsFrom = (stored: HomeWidgetPlacement[] | null | undefined, access: EffectiveAccess | null): HomeWidgetDefinition[] =>
  seesReports(access) ? storedReportWidgets(stored).map(({ reportId, size }) => reportWidgetDefinition(reportId, size)) : [];

/** Every widget this reader's Home may hold: the catalogue's, and the reports they put there. */
export const homeWidgetsFor = (
  access: EffectiveAccess | null,
  stored: HomeWidgetPlacement[] | null | undefined,
  reader: HomeReader,
): HomeWidgetDefinition[] => [
  ...availableWidgets(access, reader),
  ...reportWidgetsFrom(stored, access),
];

/**
 * Putting a report on Home and taking it off, from wherever the report is: the person's arrangement is read, the
 * widget put at the first free place that fits — as "+" in Edit home does — and saved with their other preferences.
 */
export const useHomeReports = () => {
  const t = useTranslations("home.reportWidget");
  const router = useRouter();
  const { access } = useAccess();
  const settings = useUserSettings();
  const save = useSaveUserSettings();
  const stored = React.useMemo(() => settings.data?.homeLayout ?? [], [settings.data?.homeLayout]);
  const { reader, settled } = useHomeReader();
  const ready = Boolean(settings.data) && settled && !save.isPending;

  const isOnHome = (reportId: string) => stored.some((p) => p.id === reportWidgetId(reportId) && !p.hidden);

  const write = (next: HomeWidgetPlacement[], onDone: () => void) =>
    save.mutate({ homeLayout: next }, { onSuccess: onDone, onError: (error) => toast.error(t("toasts.failed"), { description: reasonOf(error) }) });

  const placedNow = () => {
    const available = homeWidgetsFor(access, stored, reader);
    return { available, placed: arrangeHome(available, stored, homeRoleOf(access)) };
  };

  const add = (reportId: string, size: HomeWidgetSize) => {
    const { available, placed } = placedNow();
    const widget = reportWidgetDefinition(reportId, size);
    const next = addAt(placed, widget, size);
    write(toPlacements(next, [...available, widget], stored), () =>
      toast.success(t("toasts.added"), { action: { label: t("toasts.openHome"), onClick: () => router.push("/dashboard") } }),
    );
  };

  const remove = (reportId: string) => {
    const before = stored;
    const { available, placed } = placedNow();
    write(toPlacements(removeWidget(placed, reportWidgetId(reportId)), available, stored), () =>
      showUndoToast({
        message: t("toasts.removed"),
        onUndo: () => save.mutateAsync({ homeLayout: before }),
      }),
    );
  };

  return { ready, isOnHome, add, remove };
};

/** The widget on Home, with "Remove widget" for a report that is gone. */
const HomeReportWidget: React.FC<{ reportId: string; size: HomeWidgetSize; preview?: boolean }> = ({ reportId, size, preview }) => {
  const home = useHomeReports();
  return <ReportWidget reportId={reportId} size={size} preview={preview} onRemove={home.ready ? () => home.remove(reportId) : undefined} />;
};

