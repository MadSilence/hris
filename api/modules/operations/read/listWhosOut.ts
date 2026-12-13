import { hrisCompanyCalendarService } from "@/api/modules/calendar/services";
import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";
import type { CompanyCalendarAbsence, CompanyCalendarUser } from "@/models/calendar";
import type { FilterDTO } from "@/models/user/fields";
import { displayName } from "@/models/user/personName";
import { healthDataAllowed, WITHHELD } from "../healthScope";
import { cut, type Operation } from "../operation";
import { withDepartmentBranches } from "./departmentBranches";
import { filterProblem, parseFilter } from "./searchPeople";

type Args = { from: string; to: string; filters?: string[] };

/** Two months: a longer window is a report, not a question about who is away. */
export const MAX_DAYS = 62;
const PAGE = 100;
/** The roster is read page by page; past this many people the answer says it was cut rather than read on. */
export const MAX_PEOPLE = 2000;
const IDS_PER_CALL = 200;

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;

/**
 * The calendar's own two reads: the roster the reader may see, then the leave on it. Both are gated and scoped in
 * Java, and the absences carry the board's disclosure rule — a leave whose kind the reader may not know comes without
 * a policy name, and the row says only that the person is away.
 */
export const roster = async (filters: FilterDTO[] | null): Promise<{ users: CompanyCalendarUser[]; cut: boolean }> => {
  const users: CompanyCalendarUser[] = [];
  let cursor: string | undefined;
  do {
    const page = await hrisCompanyCalendarService.people({ cursor, limit: PAGE, filters });
    users.push(...page.users);
    cursor = page.nextCursor ?? undefined;
  } while (cursor && users.length < MAX_PEOPLE);
  return { users: users.slice(0, MAX_PEOPLE), cut: Boolean(cursor) || users.length > MAX_PEOPLE };
};

/** Names of the policies whose leave is health data, withheld from a model unless the company allowed it. */
export const healthPolicyNames = async (): Promise<Set<string>> => {
  if (healthDataAllowed()) return new Set();
  try {
    const policies = await hrisTimeOffPoliciesService.list();
    return new Set(policies.filter((p) => p.leaveTypeCategory === LeaveTypeCategory.Sick).map((p) => p.name));
  } catch {
    return new Set();
  }
};

export const calendarHref = (from: string, filters: FilterDTO[] | null): string => {
  const params = new URLSearchParams({ scale: "week", from });
  if (filters?.length) params.set("f", JSON.stringify(filters));
  return `/calendar?${params.toString()}`;
};

export const listWhosOut: Operation<Args> = {
  name: "list_whos_out",
  description:
    "Lists who is away between two dates, across everyone you may see on the company calendar — optionally narrowed by " +
    "field filters (the same form as search_people's, e.g. sys:department:in:<id>). Each item is one absence with the " +
    `person's name, the policy and the days it covers inside the window. The window is at most ${MAX_DAYS} days.`,
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: {
    type: "object",
    properties: {
      from: { type: "string", format: "date", description: "The first day of the window, YYYY-MM-DD." },
      to: { type: "string", format: "date", description: "The last day of the window, YYYY-MM-DD." },
      filters: {
        type: "array",
        maxItems: 10,
        items: { type: "string", maxLength: 500, description: "A filter as field:op:value[,value…], as in search_people." },
      },
    },
    required: ["from", "to"],
    additionalProperties: false,
  },
  handler: async ({ from, to, filters: texts }) => {
    if (!ISO.test(from) || !ISO.test(to) || days(from, to) < 1) {
      return { error: { code: "INVALID_ARGUMENTS", message: "The window needs a first day on or before its last day." } };
    }
    if (days(from, to) > MAX_DAYS) {
      return { error: { code: "INVALID_ARGUMENTS", message: `The window is at most ${MAX_DAYS} days; ask for a shorter one.` } };
    }
    const parsed = (texts ?? []).map((text) => ({ text, filter: parseFilter(text) }));
    const problem = filterProblem(parsed);
    if (problem) return problem;
    const filters = parsed.length ? await withDepartmentBranches(parsed.map((f) => f.filter as FilterDTO)) : null;

    const [{ users, cut: rosterCut }, health] = await Promise.all([roster(filters), healthPolicyNames()]);
    const byId = new Map(users.map((u) => [u.id, u]));
    const absences: CompanyCalendarAbsence[] = [];
    for (let i = 0; i < users.length; i += IDS_PER_CALL) {
      const userIds = users.slice(i, i + IDS_PER_CALL).map((u) => u.id);
      absences.push(...(await hrisCompanyCalendarService.absences({ from, to, userIds })));
    }
    absences.sort((a, b) => a.startDate.localeCompare(b.startDate) || name(byId.get(a.userId)).localeCompare(name(byId.get(b.userId))));

    const items = absences.map((a) => {
      const withheld = a.policyName != null && health.has(a.policyName);
      return {
        personId: a.userId,
        personName: name(byId.get(a.userId)),
        avatarUrl: byId.get(a.userId)?.avatarUrl ?? null,
        policyName: withheld ? WITHHELD : (a.policyName ?? null),
        policyColor: withheld ? null : (a.policyColor ?? null),
        status: a.status,
        startDate: a.startDate,
        endDate: a.endDate,
      };
    });
    const people = new Set(items.map((i) => i.personId)).size;
    return { ...cut(items), people, from, to, calendarHref: calendarHref(from, filters), rosterCut };
  },
};

const name = (user: CompanyCalendarUser | undefined): string => (user ? displayName(user) : "");
