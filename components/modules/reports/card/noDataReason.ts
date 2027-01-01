import type { ReportDefinition, ReportResult } from "@/api/modules/reports/dto";
import type { Scene } from "@/components/illustrations";
import type { AccessAction, ResourceCode } from "@/models/access";
import { hasNoData } from "../charts/chartData";
import type { ReportCategory } from "../ready/readyReports";

export type NoDataReason = "hours" | "gender" | "salaries" | "lifecycle" | "overdue" | "leavers" | "away" | "nothing";

export type NoDataPlace = "ATTENDANCE" | "PEOPLE" | "SALARY" | "LIFECYCLE";

/** Where the missing data is entered, and the right that opens it. */
export const NO_DATA_PLACES: Record<NoDataPlace, { href: string; resource: ResourceCode; action: AccessAction }> = {
  ATTENDANCE: { href: "/attendance", resource: "PEOPLE.ATTENDANCE", action: "MANAGE" },
  PEOPLE: { href: "/organization/people", resource: "PEOPLE.PROFILE", action: "VIEW" },
  SALARY: { href: "/salary", resource: "PEOPLE.SALARY", action: "VIEW" },
  LIFECYCLE: { href: "/processes", resource: "PEOPLE.LIFECYCLE_PROCESSES", action: "VIEW" },
};

export const CATEGORY_SCENES: Record<ReportCategory, Scene> = {
  PEOPLE: "people-s",
  HIRING: "hiring",
  LEAVING: "offboarding",
  TIME_OFF: "time-off-s",
  ATTENDANCE: "attendance-s",
  LIFECYCLE: "onboarding",
  PAY: "payroll",
};

const LEAVING = new Set(["leavers", "turnover_rate", "early_leavers"]);
const GENDER = /gender/i;

/**
 * Why a report has nothing to show, and where it can be filled in. "Nobody left", "nobody was away" and "nothing is overdue" are answers,
 * not gaps: they offer no place to go.
 */
export const noDataReason = (definition: ReportDefinition): { reason: NoDataReason; place?: NoDataPlace } => {
  const measures = (definition.measures ?? []).map((m) => m.id);
  const fields = [...(definition.groupBy ?? []).map((d) => d.field), ...(definition.measures ?? []).map((m) => m.field ?? "")];
  switch (definition.dataset ?? "PEOPLE") {
    case "ATTENDANCE":
      return { reason: "hours", place: "ATTENDANCE" };
    case "SALARY":
      return { reason: "salaries", place: "SALARY" };
    case "LIFECYCLE":
      if (measures.includes("overdue_tasks")) return { reason: "overdue" };
      return { reason: "lifecycle", place: "LIFECYCLE" };
    case "TIME_OFF":
      return { reason: "away" };
    default:
      if (measures.some((m) => LEAVING.has(m))) return { reason: "leavers" };
      if (fields.some((f) => GENDER.test(f))) return { reason: "gender", place: "PEOPLE" };
      return { reason: "nothing", place: "PEOPLE" };
  }
};

/** A report whose every zero means "nothing wrong" shows its empty state rather than a chart of zeros. */
export const zeroIsEmpty = (definition: ReportDefinition | null | undefined): boolean =>
  noDataReason(definition ?? {}).reason === "overdue";

/** Whether a run of this report has nothing to draw. */
export const reportHasNothing = (definition: ReportDefinition | null | undefined, result: ReportResult): boolean =>
  hasNoData(result, zeroIsEmpty(definition));

/** The empty state's title: "nothing overdue" is good news, not a gap waiting to be filled. */
export const noDataTitleKey = (reason: NoDataReason): "title" | "overdueTitle" =>
  reason === "overdue" ? "overdueTitle" : "title";

/** Where the server says a ready report's data is entered, as a place this screen can open; null for the rest. */
const FILL_AT_PLACES: Record<string, NoDataPlace> = {
  PROFILES: "PEOPLE",
  ATTENDANCE: "ATTENDANCE",
  SALARY: "SALARY",
  LIFECYCLE: "LIFECYCLE",
};

/**
 * A ready report the server marked as having no data: the reason read from what it counts, the place from the
 * server — and none when the server names none, since that data fills by itself.
 */
export const noDataOfReady = (definition: ReportDefinition, fillAt: string | null): { reason: NoDataReason; place?: NoDataPlace } => {
  const { reason } = noDataReason(definition);
  const place = fillAt ? FILL_AT_PLACES[fillAt] : undefined;
  return place ? { reason, place } : { reason };
};
