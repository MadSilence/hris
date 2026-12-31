/**
 * @jest-environment node
 */
const search = jest.fn();
const catalog = jest.fn();
const policies = jest.fn();
const types = jest.fn();
jest.mock("@/api/modules/activityLog/services", () => ({
  hrisActivityLogService: { search: (...a: unknown[]) => search(...a), catalog: () => catalog() },
}));
jest.mock("@/api/modules/timeOff/timeOffPolicies/services", () => ({ hrisTimeOffPoliciesService: { list: () => policies() } }));
jest.mock("@/api/modules/timeOff/leaveTypes/services", () => ({ hrisLeaveTypesService: { list: () => types() } }));

import { ForbiddenError } from "@/components/clients/exceptions";
import type { ActivityLogEntry } from "@/models/activityLog";
import { withHealthData, WITHHELD } from "../healthScope";
import { runOperation } from "../registry";

const ANN = "11111111-1111-4111-8111-111111111111";
const entry = (over: Partial<ActivityLogEntry>): ActivityLogEntry => ({
  id: "r1", createdAt: "2026-12-01T09:00:00", module: "PEOPLE", action: "USER_UPDATED", actionLabel: "Changed a profile",
  verb: null, actorUserId: "a", actorName: "Hana Ko", actorRole: null, actorType: "USER", source: null, impersonatedBy: null,
  objectType: "USER", objectId: ANN, objectName: null, targetUserId: ANN, targetUserName: "Ann Lee", ipAddress: "10.0.0.1",
  userAgent: "Firefox", traceId: "t", metadata: null, ...over,
});

type Item = { what: string; object?: string; names?: Record<string, string>; changes?: { field: string; before: string | null; after: string | null }[] };
const ask = async (rows: ActivityLogEntry[], args: Record<string, unknown> = {}, health = false) => {
  search.mockResolvedValue({ items: rows, nextCursor: null });
  return (await withHealthData(health, () => runOperation("panel", "search_activity", args))) as { items: Item[]; more: boolean; link: string };
};

beforeEach(() => {
  jest.clearAllMocks();
  policies.mockResolvedValue([
    { id: "pol-vac", name: "Vacation", leaveTypeCategory: "VACATION" },
    { id: "pol-sick", name: "Recovery days", leaveTypeCategory: "SICK" },
  ]);
  types.mockResolvedValue([{ id: "type-sick", name: "Unwell", category: "SICK" }, { id: "type-vac", name: "Holiday leave", category: "VACATION" }]);
  catalog.mockResolvedValue({
    modules: [{ code: "PEOPLE", label: "People" }, { code: "TIME_OFF", label: "Time off" }],
    actions: [
      { code: "USER_MANAGER_CHANGED", label: "Changed a manager", module: "PEOPLE", entity: null, verb: null },
      { code: "TIME_OFF_REQUEST_APPROVED", label: "Approved time off", module: "TIME_OFF", entity: null, verb: null },
    ],
    verbs: [], entities: [],
  });
});

describe("search_activity", () => {
  it("says who changed what, from what to what, and links the Logs page on the same filters", async () => {
    const out = await ask(
      [entry({ changes: [{ field: "Job title", before: "Analyst", after: "Lead" }, { field: "phone", before: "@erased", after: null }] })],
      { personId: ANN, module: "People", action: "changed a manager", from: "2026-12-01", to: "2026-12-07" },
    );
    expect(search).toHaveBeenCalledWith(
      { from: "2026-12-01T00:00:00", to: "2026-12-07T23:59:59", module: "PEOPLE", action: "USER_MANAGER_CHANGED", targetUserId: ANN }, null, 20);
    expect(out.items).toEqual([{
      at: "2026-12-01T09:00:00Z", what: "Changed a profile", module: "PEOPLE", by: "Hana Ko", about: "Ann Lee",
      changes: [{ field: "Job title", before: "Analyst", after: "Lead" }, { field: "phone", before: "removed", after: null }],
    }]);
    expect(out.link).toBe(
      `/settings/admin/logs?from=2026-12-01T00%3A00%3A00&to=2026-12-07T23%3A59%3A59&module=PEOPLE&action=USER_MANAGER_CHANGED&targetUserId=${ANN}`);
  });

  it("names everybody a line about several people is about", async () => {
    const out = await ask([entry({
      targetUserId: null, targetUserName: null,
      targetPeople: [{ id: ANN, name: "Ann Lee", avatarUrl: null }, { id: null, name: null, avatarUrl: null }],
    })]);
    expect(out.items[0]).toMatchObject({ about: "Ann Lee, somebody who left" });
  });

  it("answers an unknown module or action with those there are, and never searches with it", async () => {
    expect(await ask([], { module: "Payroll" })).toMatchObject({ error: { message: expect.stringContaining("PEOPLE, TIME_OFF") } });
    expect(await ask([], { action: "approve the time off" })).toMatchObject({ error: { message: expect.stringContaining("TIME_OFF_REQUEST_APPROVED") } });
    expect(search).not.toHaveBeenCalled();
  });

  it("does not exist outside noddo, and passes Java's refusal on", async () => {
    expect(await runOperation("mcp", "search_activity", {})).toMatchObject({ error: { code: "UNKNOWN_OPERATION" } });
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    search.mockRejectedValue(new ForbiddenError("no", { status: 403, code: "E00403" }));
    expect(await runOperation("panel", "search_activity", {})).toMatchObject({ error: { code: "E00403" } });
  });

  const timeOff = { module: "TIME_OFF", objectType: "TIME_OFF_REQUEST", objectId: "req", actionLabel: "Approved time off" } as const;
  const places: [string, Partial<ActivityLogEntry>][] = [
    ["the policy a request is under", { ...timeOff, mentions: [{ key: "policyId", id: "pol-sick", name: "Recovery days", gone: false }] }],
    ["the policy somebody was moved to", { ...timeOff, mentions: [{ key: "newPolicyId", id: "pol-sick", name: "Recovery days", gone: false }] }],
    ["the policy an assignment gave", {
      module: "ASSIGNMENTS", objectType: null, metadata: { assignableType: "TIME_OFF_POLICY" },
      mentions: [{ key: "assignableId", id: "pol-sick", name: "Recovery days", gone: false }],
    }],
    ["the policy itself", { module: "TIME_OFF", objectType: "TIME_OFF_POLICY", objectId: "pol-sick", objectName: "Recovery days" }],
    ["the leave type itself", { module: "TIME_OFF", objectType: "LEAVE_TYPE", objectId: "type-sick", objectName: "Unwell" }],
    ["the sentence of the line", { summary: "Moved Ann Lee to Recovery days" }],
    ["an old value", { module: "SALARY", changes: [{ field: "overtimeLeaveType", before: "Unwell", after: null }] }],
    ["a new value among others", { changes: [{ field: "policies", before: null, after: "Vacation, Recovery days" }] }],
    ["any other object named after it", { module: "AUTOMATIONS", objectType: "AUTOMATION_RULE", objectId: "x", objectName: "After Recovery days" }],
  ];
  it.each(places)("withholds a sick leave's name in %s, unless the company allows it", async (_where, over) => {
    const text = JSON.stringify((await ask([entry(over)])).items);
    expect(text).toContain(WITHHELD);
    expect(text).not.toMatch(/Recovery days|Unwell/);
    expect(JSON.stringify((await ask([entry(over)], {}, true)).items)).toMatch(/Recovery days|Unwell/);
  });

  it("withholds what no id can tell: an old name, a deleted policy, the doctor's note a leave asked for", async () => {
    const out = await ask([
      entry({ module: "TIME_OFF", objectType: "TIME_OFF_POLICY", objectId: "pol-sick", objectName: "Recovery days", changes: [{ field: "name", before: "Convalescence", after: "Recovery days" }] }),
      entry({ ...timeOff, mentions: [{ key: "policyId", id: "deleted", name: "Convalescence", gone: true }] }),
      entry({ module: "SALARY", changes: [{ field: "leaveType", before: "Convalescence", after: "Holiday leave" }] }),
      entry({ module: "DOCUMENTS", objectType: "LIFECYCLE_TASK", objectName: "Doctor’s note" }),
    ]);
    const text = JSON.stringify(out.items);
    expect(text).not.toMatch(/Convalescence|Doctor|Recovery/);
    expect(out.items[2].changes).toEqual([{ field: "leaveType", before: WITHHELD, after: "Holiday leave" }]);
  });

  it("goes on naming the leaves that say nothing about health", async () => {
    const out = await ask([entry({ ...timeOff, mentions: [{ key: "policyId", id: "pol-vac", name: "Vacation", gone: false }], changes: [{ field: "startDate", before: "2026-12-01", after: "2026-12-02" }] })]);
    expect(out.items[0].names).toEqual({ policy: "Vacation" });
    expect(out.items[0].changes).toEqual([{ field: "startDate", before: "2026-12-01", after: "2026-12-02" }]);
  });

  it("names no leave when the catalogue cannot be read", async () => {
    policies.mockRejectedValue(new Error("refused"));
    const out = await ask([entry({ ...timeOff, mentions: [{ key: "policyId", id: "pol-vac", name: "Vacation", gone: false }] })]);
    expect(out.items[0].names).toEqual({ policy: WITHHELD });
  });

  it("does not tell a withheld name by finding a line by it", async () => {
    const rows = [
      entry({ module: "TIME_OFF", objectType: "TIME_OFF_POLICY", objectId: "pol-sick", objectName: "Recovery days" }),
      entry({ module: "TIME_OFF", objectType: "TIME_OFF_POLICY", objectId: "pol-vac", objectName: "Recovery of vacation", targetUserName: null }),
    ];
    expect((await ask(rows, { text: "recovery" })).items.map((i) => i.object)).toEqual(["Recovery of vacation"]);
    expect((await ask(rows, { text: "recovery" }, true)).items).toHaveLength(2);
  });
});
