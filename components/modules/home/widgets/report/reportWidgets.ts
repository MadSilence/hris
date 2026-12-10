import type { HomeWidgetPlacement, HomeWidgetSize } from "@/models/home";
import type { ChartKind } from "@/components/modules/reports/charts";

/**
 * A report on Home. Its widget id is `report-` and the report's own id — a ready report's key or a saved report's
 * id — so several stand side by side and each remembers its report; each is counted with the reader's own rights.
 */
export const REPORT_WIDGET_PREFIX = "report-";

export const reportWidgetId = (reportId: string): string => `${REPORT_WIDGET_PREFIX}${reportId}`;

export const isReportWidgetId = (id: string): boolean => id.startsWith(REPORT_WIDGET_PREFIX) && id.length > REPORT_WIDGET_PREFIX.length;

export const reportIdOf = (widgetId: string): string | null =>
  isReportWidgetId(widgetId) ? widgetId.slice(REPORT_WIDGET_PREFIX.length) : null;

const SAVED_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A saved report has a UUID; anything else is a ready report's key. */
export const isSavedReportId = (reportId: string): boolean => SAVED_ID.test(reportId);

/**
 * The sizes a report's chart has on Home — only these are offered, nothing is shown disabled. Lines and stacked bars
 * have no Small, a heat map is Large only, a table of numbers has no Small; a list of people has all three.
 */
export const reportWidgetSizes = (chart: ChartKind, listOfPeople: boolean): HomeWidgetSize[] => {
  switch (chart) {
    case "MULTI_LINE":
    case "STACKED_BARS":
      return ["M", "L"];
    case "HEAT_MAP":
      return ["L"];
    case "TABLE":
      return listOfPeople ? ["S", "M", "L"] : ["M", "L"];
    default:
      return ["S", "M", "L"];
  }
};

/** Medium first, or the smallest the chart has. */
export const firstReportSize = (sizes: readonly HomeWidgetSize[]): HomeWidgetSize => (sizes.includes("M") ? "M" : sizes[0] ?? "L");

/** The report widgets of a saved arrangement, each with the size it was put on Home at. */
export const storedReportWidgets = (stored: HomeWidgetPlacement[] | null | undefined): { reportId: string; size: HomeWidgetSize }[] =>
  (stored ?? []).flatMap((placement) => {
    const reportId = reportIdOf(placement.id);
    return reportId && !placement.hidden ? [{ reportId, size: placement.size ?? "M" }] : [];
  });
