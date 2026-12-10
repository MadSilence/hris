import type { ReadyReportCategory, ReportDefinition, ReportTemplateDTO } from "@/api/modules/reports/dto";

/** The seven categories of ready reports, in the order of the page. */
export const REPORT_CATEGORIES = ["PEOPLE", "HIRING", "LEAVING", "TIME_OFF", "ATTENDANCE", "LIFECYCLE", "PAY"] as const satisfies readonly ReadyReportCategory[];
export type ReportCategory = ReadyReportCategory;

/** The address of a category's page: `/reports/category/time-off`. */
export const categorySlug = (category: ReportCategory): string => category.toLowerCase().replace(/_/g, "-");

export const categoryOfSlug = (slug: string): ReportCategory | null => {
  const name = slug.toUpperCase().replace(/-/g, "_");
  return (REPORT_CATEGORIES as readonly string[]).includes(name) ? (name as ReportCategory) : null;
};

/** How many reports of a category stand on Overview; "All {n} reports" opens the rest. */
export const OVERVIEW_PER_CATEGORY = 4;

/** A report that comes with noddo, as the screens use it. */
export type ReadyReport = {
  /** The hidden stable id: what a pin and Home keep. */
  key: string;
  name: string;
  description: string | null;
  category: ReportCategory;
  /** Its place inside the category. */
  order: number;
  definition: ReportDefinition;
  /** This company has not entered what it counts: the "no data yet" card, never a run of zeros. */
  noData: boolean;
  /** Where that data is entered, when it can be. */
  fillAt: string | null;
};

/**
 * The gallery as ready reports, in each category's order. One the engine cannot count yet is not listed at all —
 * never a "no data" card. The chart named beside the definition becomes the definition's hint.
 */
export const readyReportsFrom = (templates: ReportTemplateDTO[]): ReadyReport[] =>
  templates
    .flatMap((dto): ReadyReport[] =>
      dto.available && dto.definition
        ? [
            {
              key: dto.key,
              name: dto.name || dto.title,
              description: dto.description ?? null,
              category: dto.category,
              order: dto.order,
              definition: { ...dto.definition, chart: { type: dto.chart } },
              noData: dto.noData,
              fillAt: dto.fillAt ?? null,
            },
          ]
        : [],
    )
    .sort((a, b) => REPORT_CATEGORIES.indexOf(a.category) - REPORT_CATEGORIES.indexOf(b.category) || a.order - b.order);

export const reportsOf = (reports: ReadyReport[], category: ReportCategory): ReadyReport[] =>
  reports.filter((r) => r.category === category);

/** A search by name, any case, the words in any order. */
export const matchesQuery = (name: string, query: string): boolean => {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const haystack = name.toLowerCase();
  return words.every((w) => haystack.includes(w));
};

const SAVED_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A saved report's id is a UUID; anything else a pin or an address holds is a ready report's key. */
export const isSavedReportId = (id: string): boolean => SAVED_ID.test(id);

const HIRING_MEASURES = new Set(["hires", "rehires", "early_leavers", "retention_rate"]);
const LEAVING_MEASURES = new Set(["leavers", "turnover_rate", "regrettable_turnover_rate"]);

/**
 * The category a saved report reads as, for its "no data yet" picture: its ready report's when it is a copy of one,
 * else what it counts — the server names no category for a report of one's own.
 */
export const categoryOfSaved = (
  report: { templateKey?: string | null; definition: ReportDefinition },
  ready: ReadyReport[],
): ReportCategory => {
  const source = report.templateKey ? ready.find((r) => r.key === report.templateKey) : undefined;
  if (source) return source.category;
  switch (report.definition.dataset ?? "PEOPLE") {
    case "TIME_OFF":
      return "TIME_OFF";
    case "ATTENDANCE":
      return "ATTENDANCE";
    case "LIFECYCLE":
      return "LIFECYCLE";
    case "SALARY":
      return "PAY";
    default: {
      const ids = (report.definition.measures ?? []).map((m) => m.id);
      if (ids.some((id) => HIRING_MEASURES.has(id))) return "HIRING";
      if (ids.some((id) => LEAVING_MEASURES.has(id))) return "LEAVING";
      return "PEOPLE";
    }
  }
};
