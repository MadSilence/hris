/**
 * @jest-environment node
 */
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";
import { ForbiddenError } from "@/components/clients/exceptions";

const people = jest.fn();
const absences = jest.fn();
jest.mock("@/api/modules/calendar/services", () => ({
  hrisCompanyCalendarService: {
    people: (...args: unknown[]) => people(...args),
    absences: (...args: unknown[]) => absences(...args),
  },
}));
const getById = jest.fn();
jest.mock("@/api/modules/teams/services", () => ({
  hrisTeamsService: { getById: (...args: unknown[]) => getById(...args) },
}));
const policies = jest.fn();
jest.mock("@/api/modules/timeOff/timeOffPolicies/services", () => ({
  hrisTimeOffPoliciesService: { list: () => policies() },
}));

import { WITHHELD } from "../healthScope";
import { NOT_VISIBLE } from "../operation";
import { runOperation } from "../registry";
import { MAX_STAFFING_DAYS } from "./getTeamStaffing";

const TEAM = "11111111-1111-4111-8111-111111111111";

type Result = {
  teamName: string;
  members: number;
  days: { date: string; away: number; pending: number; available: number }[];
  absences: { items: { personName: string; policyName: string | null }[]; total: number };
  calendarHref: string;
};

const user = (id: string, firstName: string) => ({ id, firstName, lastName: "Doe", email: `${id}@x.test`, avatarUrl: null });

beforeEach(() => {
  people.mockReset();
  absences.mockReset();
  getById.mockReset();
  policies.mockResolvedValue([{ id: "sick", name: "Sick leave", leaveTypeCategory: LeaveTypeCategory.Sick }]);
});

describe("get_team_staffing", () => {
  it("counts, day by day, who of the team's visible members is away or pending against its size", async () => {
    getById.mockResolvedValue({ id: TEAM, name: "Payroll" });
    people.mockResolvedValue({ users: [user("a", "Ann"), user("b", "Bo"), user("c", "Cy")], nextCursor: null });
    absences.mockResolvedValue([
      { userId: "a", startDate: "2026-12-14", endDate: "2026-12-15", status: "APPROVED", policyName: "Sick leave" },
      { userId: "b", startDate: "2026-12-15", endDate: "2026-12-15", status: "PENDING" },
    ]);

    const out = (await runOperation("panel", "get_team_staffing", { teamId: TEAM, from: "2026-12-14", to: "2026-12-16" })) as Result;

    const filters = [{ field: "sys:team", op: "has_any", values: [TEAM] }];
    expect(people).toHaveBeenCalledWith(expect.objectContaining({ filters }));
    expect(absences).toHaveBeenCalledWith({ from: "2026-12-14", to: "2026-12-16", userIds: ["a", "b", "c"] });
    expect(out).toMatchObject({ teamName: "Payroll", members: 3 });
    expect(out.days).toEqual([
      { date: "2026-12-14", away: 1, pending: 0, available: 2 },
      { date: "2026-12-15", away: 1, pending: 1, available: 2 },
      { date: "2026-12-16", away: 0, pending: 0, available: 3 },
    ]);
    expect(out.absences.items[0]).toMatchObject({ personName: "Ann Doe", policyName: WITHHELD });
    expect(new URL(out.calendarHref, "http://x").searchParams.get("f")).toBe(JSON.stringify(filters));
  });

  it("still answers when the reader may see the members but not the team itself", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    getById.mockRejectedValue(new ForbiddenError("no", { status: 403, code: "E00403" }));
    people.mockResolvedValue({ users: [], nextCursor: null });
    absences.mockResolvedValue([]);

    const out = (await runOperation("panel", "get_team_staffing", { teamId: TEAM, from: "2026-12-14", to: "2026-12-14" })) as Result;

    expect(out).toMatchObject({ teamName: NOT_VISIBLE, members: 0 });
  });

  it("refuses a window past its length before reading anything", async () => {
    const out = await runOperation("panel", "get_team_staffing", { teamId: TEAM, from: "2026-01-01", to: "2026-03-01" });

    expect(out).toMatchObject({ error: { message: expect.stringContaining(String(MAX_STAFFING_DAYS)) } });
    expect(people).not.toHaveBeenCalled();
  });
});
