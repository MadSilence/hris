/**
 * @jest-environment node
 */
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";

const ME = "4b0f7a3e-1c2d-4e5f-8a9b-0c1d2e3f4a5b";
const ID = "4b0f7a3e-1c2d-4e5f-8a9b-0c1d2e3f4a5c";
const DAY = "2026-12-14";

const person = { id: ME, firstName: "Ann", lastName: "Lee", status: "ACTIVE", policies: [{ id: "pol1", name: "Sick leave" }] };
const request = { id: "r1", userId: ME, policyId: "pol1", status: "PENDING", startDate: DAY, endDate: DAY, requestedAmount: 1, unit: "DAYS" };
const balance = { id: "b", assignmentId: ID, policyId: "pol1", periodStart: "2026-01-01", periodEnd: null, currentBalance: 5, pendingBalance: 0, availableBalance: 5 };
const task = {
  id: "t1", title: "Upload a note for Sick leave", timeOff: { requestId: "r1", policyName: "Sick leave" }, kind: "UPLOAD", status: "OPEN",
  subject: { id: ME, name: "Ann Lee" }, assignee: { id: ID, name: "Bo Ray" }, dueDate: DAY, waitingFor: [],
};
const absence = { userId: ME, startDate: DAY, endDate: DAY, status: "APPROVED", policyName: "Sick leave", policyColor: "red" };
const planned = {
  id: "c1", kind: "ASSIGNMENT_START", labelKey: "ASSIGNMENT_START.POLICY", effectiveAt: DAY, scheduledBy: null, fieldId: "sys:policy",
  value: { id: "pol1", name: "Sick leave" }, subject: null,
};
const report = {
  shape: "AGGREGATE",
  columns: [{ key: "time_off:category", label: "Leave category", kind: "DIMENSION" }, { key: "sick_days", label: "Days of sick leave", kind: "MEASURE" }],
  rows: [{ dimensions: [{ value: "SICK", label: "Sick leave" }], values: { sick_days: 3 } }],
};

jest.mock("@/api/clients/hrisApiClient/callerId", () => ({ callerId: async () => ME }));
jest.mock("@/api/modules/timeOff/timeOffPolicies/services", () => ({
  hrisTimeOffPoliciesService: {
    list: async () => [
      { id: "pol1", name: "Sick leave", leaveTypeCategory: LeaveTypeCategory.Sick },
      { id: "annual", name: "Annual leave", leaveTypeCategory: LeaveTypeCategory.Vacation },
    ],
  },
}));
jest.mock("@/api/modules/timeOff/leaveTypes/services", () => ({
  hrisLeaveTypesService: { list: async () => [{ id: "type1", name: "Sick leave", category: LeaveTypeCategory.Sick }] },
}));
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({
  hrisApiUsersService: {
    getUser: async () => ({ ...person, fieldAccess: { "sys:policy": "VIEW" } }),
    search: async () => ({ items: [person] }),
    searchCount: async () => ({ count: 1 }),
    getFields: async () => [{ id: "sys:policy", level: "VIEW", viewScopes: ["COMPANY"] }],
  },
}));
jest.mock("@/api/modules/calendar/services", () => ({
  hrisCompanyCalendarService: { people: async () => ({ users: [person], nextCursor: null }), absences: async () => [absence] },
}));
jest.mock("@/api/modules/teams/services", () => ({ hrisTeamsService: { getById: async () => ({ id: ID, name: "Payroll" }), list: async () => [] } }));
jest.mock("@/api/modules/attendance/services", () => ({
  hrisApiAttendanceService: {
    payPeriod: async () => ({ from: DAY, to: DAY, today: DAY }),
    log: async () => ({
      person, from: DAY, to: DAY, expectedUntil: DAY,
      totals: { loggedMinutes: 0, expectedMinutes: 0, overtimeMinutes: 0 },
      days: [{ date: DAY, loggedMinutes: 0, normMinutes: 0, overtimeMinutes: 0, onLeave: true, leaveName: "Sick leave", employed: true, workingDay: true }],
    }),
  },
}));
jest.mock("@/api/modules/timeOff/employeeTimeOffBalances/services", () => ({
  hrisEmployeeTimeOffBalancesService: { listByUserId: async () => [balance] },
}));
jest.mock("@/api/modules/timeOff/timeOffRequests/services", () => ({
  hrisTimeOffRequestsService: {
    listByUserId: async () => [request],
    listAwaitingMe: async () => [request],
    listOverlaps: async () => [],
    previewDuration: async () => ({ amount: 1, unit: "DAYS" }),
    previewApprovers: async () => ({ deciders: [] }),
    getDecisionContext: async () => ({ request, leaveTypeName: "Sick leave", requesterName: "Ann Lee", awaitingYou: true, balance }),
  },
}));
jest.mock("@/api/modules/lifecycle/services", () => ({
  hrisApiLifecycleService: { tasksPage: async () => ({ tasks: [task], canSeeAll: false }) },
}));
jest.mock("@/api/modules/notifications/services", () => ({
  hrisNotificationsService: {
    waitingOnMe: async () => ({ count: 2, requests: [request], tasks: [task], envelopes: [], agreements: [], hours: null }),
  },
}));
jest.mock("@/api/modules/users/modules/scheduledChanges/services", () => ({
  hrisUserScheduledChangesService: { listByUserId: async () => [planned], listCompany: async () => [{ person: { id: ME, name: "Ann Lee" }, change: planned }] },
}));
jest.mock("@/api/modules/activityLog/services", () => ({
  hrisActivityLogService: {
    search: async () => ({
      items: [{
        id: "e1", createdAt: "2026-12-14T10:00:00Z", module: "TIME_OFF", actionLabel: "Asked for Sick leave", actorName: "Ann Lee",
        objectType: "TIME_OFF_POLICY", objectId: "pol1", objectName: "Sick leave", changes: [], mentions: [], metadata: {},
      }],
      nextCursor: null,
    }),
  },
}));
jest.mock("@/api/modules/reports/services", () => ({
  hrisApiReportsService: {
    run: async () => report,
    datasets: async () => ({
      dataset: "TIME_OFF",
      fields: [{ id: "time_off:category", health: true }, { id: "sys:department", health: false }],
      measures: [
        { id: "sick_days", health: true },
        { id: "sick_spells", health: true },
        { id: "bradford_factor", health: true },
        { id: "absence_days", health: false },
        { id: "headcount", health: false },
      ],
    }),
    drivers: async () => ({
      measure: "sick_days", label: "Days of sick leave", from: DAY, to: DAY, before: 1, after: 2, delta: 1,
      drivers: [],
    }),
  },
}));
jest.mock("@/api/modules/proposals", () => ({
  ...jest.requireActual("@/api/modules/proposals/english"),
  hrisApiProposalsService: { propose: async () => ({ id: "p1", origin: "assistant" }) },
}));

import { hrisApiReportsService } from "@/api/modules/reports/services";
import { withHealthData } from "./healthScope";
import { OPERATIONS, runOperation } from "./registry";

const window = { from: DAY, to: DAY };

/** A call of each operation that could say somebody was ill, over data where somebody was. */
const CALLS: Record<string, Record<string, unknown>> = {
  get_person: { personId: ME },
  search_people: { fields: ["sys:policy"] },
  get_scheduled_changes: { personId: ME },
  list_scheduled_changes: window,
  get_attendance: { personId: ME, ...window },
  get_team_staffing: { teamId: ID, ...window },
  get_time_off_balances: { personId: ME },
  list_my_tasks: {},
  list_requests_awaiting_me: {},
  list_time_off_requests: { personId: ID },
  list_waiting_on_me: {},
  list_whos_out: window,
  search_activity: {},
  run_report: { dataset: "TIME_OFF", measures: [{ id: "sick_days" }] },
  explain_change: { dataset: "TIME_OFF", measure: { id: "sick_days" }, ...window },
  propose_report: { name: "Absence", dataset: "TIME_OFF", measures: [{ id: "sick_days" }] },
  propose_time_off_request: { personId: ME, assignmentId: ID, startDate: DAY, endDate: DAY },
  propose_time_off_decision: { requestId: ID, decision: "APPROVE" },
  propose_task_change: { taskId: "4b0f7a3e-1c2d-4e5f-8a9b-0c1d2e3f4a5d", dueDate: "2026-12-20" },
};

/** The refusal itself says what it refuses. */
const said = (result: unknown) => {
  const code = (result as { error?: { code?: string } }).error?.code;
  return code === "HEALTH_DATA_WITHHELD" ? code : JSON.stringify(result);
};

describe("an operation that could say somebody was ill", () => {
  beforeAll(() => {
    task.id = CALLS.propose_task_change.taskId as string;
  });

  it("declares it, and has a call below", () => {
    const switched = OPERATIONS.filter((o) => o.health === "switched").map((o) => o.name);
    expect(Object.keys(CALLS).sort()).toEqual(switched.sort());
  });

  it.each(Object.entries(CALLS))("%s keeps it back while the company has not allowed it", async (name, args) => {
    const result = await runOperation("panel", name, args);
    expect(said(result)).not.toMatch(/sick/i);
    expect(said(result)).not.toContain("INVALID_ARGUMENTS");
  });

  it.each(Object.entries(CALLS))("%s says it once the company has", async (name, args) => {
    expect(JSON.stringify(await withHealthData(true, () => runOperation("panel", name, args)))).toMatch(/sick/i);
  });
});

describe("a report about sick leave", () => {
  const asked: [string, Record<string, unknown>][] = [
    ["a measure", { measures: [{ id: "bradford_factor" }] }],
    ["spells", { measures: [{ id: "headcount" }, { id: "sick_spells" }] }],
    ["the kind of leave as a group", { measures: [{ id: "absence_days" }], groupBy: [{ field: "time_off:category" }] }],
    ["the kind of leave as a filter", { measures: [{ id: "absence_days" }], filters: ["time_off:category:in:SICK"] }],
    ["the kind of leave as the measured field", { measures: [{ id: "count_distinct", field: "time_off:category" }] }],
  ];
  it.each(asked)("is refused by %s", async (_, args) => {
    expect(await runOperation("mcp", "run_report", { dataset: "TIME_OFF", ...args })).toMatchObject({ error: { code: "HEALTH_DATA_WITHHELD" } });
  });

  it("does not stand in the way of time away as a whole", async () => {
    expect(await runOperation("mcp", "run_report", { dataset: "TIME_OFF", measures: [{ id: "absence_days" }] })).toHaveProperty("rows");
    expect(await runOperation("mcp", "explain_change", { dataset: "TIME_OFF", measure: { id: "absence_days" }, ...window })).toHaveProperty("drivers");
  });

  it("goes by the server's mark, and lets nothing through when the marks cannot be read", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    const datasets = jest.spyOn(hrisApiReportsService, "datasets");
    datasets.mockResolvedValueOnce({ dataset: "TIME_OFF", fields: [], measures: [{ id: "a_new_one", health: true }] } as never);
    expect(await runOperation("mcp", "run_report", { dataset: "TIME_OFF", measures: [{ id: "a_new_one" }] })).toMatchObject({ error: { code: "HEALTH_DATA_WITHHELD" } });
    datasets.mockRejectedValueOnce(new Error("Down"));
    expect(await runOperation("mcp", "run_report", { dataset: "TIME_OFF", measures: [{ id: "a_new_one" }] })).toHaveProperty("error");
  });
});
