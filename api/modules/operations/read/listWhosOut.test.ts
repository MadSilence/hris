/**
 * @jest-environment node
 */
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";

const people = jest.fn();
const absences = jest.fn();
jest.mock("@/api/modules/calendar/services", () => ({
  hrisCompanyCalendarService: {
    people: (...args: unknown[]) => people(...args),
    absences: (...args: unknown[]) => absences(...args),
  },
}));
const policies = jest.fn();
jest.mock("@/api/modules/timeOff/timeOffPolicies/services", () => ({
  hrisTimeOffPoliciesService: { list: () => policies() },
}));

import { withHealthData, WITHHELD } from "../healthScope";
import { runOperation } from "../registry";
import { MAX_DAYS } from "./listWhosOut";

type Result = {
  items: { personId: string; personName: string; policyName: string | null; policyColor: string | null; startDate: string }[];
  total: number;
  people: number;
  calendarHref: string;
  rosterCut: boolean;
};

const user = (id: string, firstName: string, preferredName: string | null = null) => ({
  id,
  firstName,
  lastName: "Doe",
  preferredName,
  email: `${id}@x.test`,
  avatarUrl: null,
});

beforeEach(() => {
  people.mockReset();
  absences.mockReset();
  policies.mockResolvedValue([
    { id: "annual", name: "Annual leave", leaveTypeCategory: LeaveTypeCategory.Vacation },
    { id: "sick", name: "Sick leave", leaveTypeCategory: LeaveTypeCategory.Sick },
  ]);
});

describe("list_whos_out", () => {
  it("names no leave when the catalogue that would tell sick leave apart cannot be read", async () => {
    people.mockResolvedValue({ users: [user("a", "Ann")], nextCursor: null });
    absences.mockResolvedValue([{ userId: "a", startDate: "2026-12-14", endDate: "2026-12-14", status: "APPROVED", policyName: "Sick leave", policyColor: "red" }]);
    policies.mockRejectedValue(new Error("down"));
    const out = (await runOperation("panel", "list_whos_out", { from: "2026-12-14", to: "2026-12-20" })) as Result;
    expect(out.items[0]).toMatchObject({ policyName: WITHHELD, policyColor: null });
  });

  it("reads every page of the roster the reader may see, then the leave on it, earliest first", async () => {
    people
      .mockResolvedValueOnce({ users: [user("a", "Ann"), user("b", "Bo")], nextCursor: "next" })
      .mockResolvedValueOnce({ users: [user("c", "Cy", "Cyrus")], nextCursor: null });
    absences.mockResolvedValue([
      { userId: "c", startDate: "2026-12-16", endDate: "2026-12-18", status: "APPROVED", policyName: "Annual leave", policyColor: "ocean" },
      { userId: "a", startDate: "2026-12-14", endDate: "2026-12-14", status: "PENDING" },
    ]);

    const out = (await runOperation("panel", "list_whos_out", { from: "2026-12-14", to: "2026-12-20" })) as Result;

    expect(people).toHaveBeenCalledTimes(2);
    expect(absences).toHaveBeenCalledWith({ from: "2026-12-14", to: "2026-12-20", userIds: ["a", "b", "c"] });
    expect(out.items.map((i) => i.personName)).toEqual(["Ann Doe", "Cyrus Doe"]);
    // A leave whose kind the reader may not know arrives without a policy and is passed on without one.
    expect(out.items[0]).toMatchObject({ policyName: null, policyColor: null });
    expect(out).toMatchObject({ total: 2, people: 2, calendarHref: "/calendar?scale=week&from=2026-12-14", rosterCut: false });
  });

  it("keeps a filter on the roster and in the calendar link", async () => {
    people.mockResolvedValue({ users: [], nextCursor: null });
    absences.mockResolvedValue([]);

    const out = (await runOperation("panel", "list_whos_out", {
      from: "2026-12-14",
      to: "2026-12-20",
      filters: ["sys:department:in:d1"],
    })) as Result;

    // A department is asked for with the units under it.
    const filters = [{ field: "sys:department", op: "in_subtree", value: null, values: ["d1"] }];
    expect(people).toHaveBeenCalledWith(expect.objectContaining({ filters }));
    expect(new URL(out.calendarHref, "http://x").searchParams.get("f")).toBe(JSON.stringify([{ field: "sys:department", op: "in_subtree", values: ["d1"], value: null }]));
  });

  it("withholds sick leave's kind from a model unless the company allowed health data", async () => {
    people.mockResolvedValue({ users: [user("a", "Ann")], nextCursor: null });
    absences.mockResolvedValue([
      { userId: "a", startDate: "2026-12-14", endDate: "2026-12-15", status: "APPROVED", policyName: "Sick leave", policyColor: "rose" },
    ]);
    const args = { from: "2026-12-14", to: "2026-12-20" };

    const withheld = (await runOperation("panel", "list_whos_out", args)) as Result;
    const allowed = (await withHealthData(true, () => runOperation("panel", "list_whos_out", args))) as Result;

    expect(withheld.items[0]).toMatchObject({ personName: "Ann Doe", policyName: WITHHELD, policyColor: null });
    expect(allowed.items[0]).toMatchObject({ policyName: "Sick leave", policyColor: "rose" });
  });

  it("refuses a window that runs backwards or past its length, before reading anything", async () => {
    const backwards = await runOperation("panel", "list_whos_out", { from: "2026-12-20", to: "2026-12-14" });
    const long = await runOperation("panel", "list_whos_out", { from: "2026-01-01", to: "2026-06-30" });

    expect(backwards).toMatchObject({ error: { code: "INVALID_ARGUMENTS" } });
    expect(long).toMatchObject({ error: { message: expect.stringContaining(String(MAX_DAYS)) } });
    expect(people).not.toHaveBeenCalled();
  });
});
