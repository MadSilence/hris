import { hrisApiAttendanceService } from "@/api/modules/attendance/services";
import type { FilterDTO } from "@/models/user/fields";
import { displayName } from "@/models/user/personName";
import { cut, LIST_LIMIT, type Operation } from "../operation";
import { attendancePeriod, PERIOD_PROPERTIES } from "./attendancePeriod";
import { withDepartmentBranches } from "./departmentBranches";
import { filterProblem, parseFilter } from "./searchPeople";

type Args = { from?: string; to?: string; filters?: string[] };

/** The Missing hours tab: people with a past working day and no hours on it. */
export const listMissingHours: Operation<Args> = {
  name: "list_missing_hours",
  description:
    "Lists the people who have working days with no hours logged in a period, with those days. Covers everyone whose attendance you may see, optionally narrowed by the filters search_people takes. For one person use get_attendance.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: {
      ...PERIOD_PROPERTIES,
      filters: { type: "array", maxItems: 10, items: { type: "string", maxLength: 500 } },
    },
    additionalProperties: false,
  },
  handler: async ({ from, to, filters: texts }) => {
    const parsed = (texts ?? []).map((text) => ({ text, filter: parseFilter(text) }));
    const problem = filterProblem(parsed);
    if (problem) return problem;
    const period = await attendancePeriod(from, to);
    if ("error" in period) return period;
    const filters = parsed.length ? await withDepartmentBranches(parsed.map((f) => f.filter as FilterDTO)) : null;
    const page = await hrisApiAttendanceService.report({ ...period, filters, missingOnly: true, limit: LIST_LIMIT });
    const params = new URLSearchParams({ tab: "missing", date: period.from });
    if (filters?.length) params.set("filters", JSON.stringify(filters));
    return {
      from: period.from,
      to: period.to,
      ...cut(
        page.items.map(({ person, totals, days = [] }) => ({
          personId: person.id,
          personName: displayName(person),
          missingDays: totals.missingDays ?? 0,
          dates: days.filter((d) => d.missing).map((d) => d.date),
        })),
        page.missingTotal ?? page.total ?? page.items.length,
      ),
      link: `/attendance?${params.toString()}`,
    };
  },
};
