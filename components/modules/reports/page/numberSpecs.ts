import type { ReportOverviewFigure, ReportOverviewNumber } from "@/api/modules/reports/dto";

/** Four stand on the plaque at a time; the server refuses any other count. */
export const NUMBERS_SHOWN = 4;

/** The measures each number carries, by key: hires and leavers stand side by side ("14 / 8"). */
const MEASURES: Record<ReportOverviewNumber, string[]> = {
  HEADCOUNT: ["headcount"],
  HIRES_AND_LEAVERS: ["hires", "leavers"],
  TURNOVER: ["turnover_rate"],
  ABSENCE_RATE: ["absence_rate"],
  PEOPLE_AWAY_TODAY: ["people_away"],
  AVERAGE_TENURE: ["avg_tenure"],
};

const PERCENT = new Set<ReportOverviewNumber>(["TURNOVER", "ABSENCE_RATE"]);

export const isPercentNumber = (id: ReportOverviewNumber): boolean => PERCENT.has(id);

const numberOf = (raw: unknown): number | null => {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  if (typeof raw === "string" && raw.trim() !== "") {
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

/** A number's figures as counted: the first, and the second when it has two. Null where nothing could be counted. */
export const figuresOf = (figure: ReportOverviewFigure | undefined): { first: number | null; second: number | null } => {
  if (!figure || figure.unavailable) return { first: null, second: null };
  const [a, b] = MEASURES[figure.id];
  return {
    first: numberOf(figure.values?.[a]),
    second: b ? numberOf(figure.values?.[b]) : null,
  };
};

/**
 * How each figure moved since the same date a year earlier, to one decimal so a float's noise never reads as a change.
 * Null where the server has no year-ago value or the number itself was not counted.
 */
export const changesOf = (figure: ReportOverviewFigure | undefined): { first: number; second: number | null } | null => {
  if (!figure?.previous) return null;
  const now = figuresOf(figure);
  const [a, b] = MEASURES[figure.id];
  const was = (key: string | undefined) => (key ? numberOf(figure.previous?.[key]) : null);
  const diff = (n: number | null, w: number | null) => (n === null || w === null ? null : Math.round((n - w) * 10) / 10);
  const first = diff(now.first, was(a));
  if (first === null) return null;
  const second = b ? diff(now.second, was(b)) : null;
  if (b && second === null) return null;
  return { first, second };
};

/** The quarter of a `YYYY-MM-DD` day, 1 to 4. */
export const quarterOf = (iso: string): number => Math.floor((Number(iso.slice(5, 7)) - 1) / 3) + 1;
