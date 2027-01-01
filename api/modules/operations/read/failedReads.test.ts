/**
 * @jest-environment node
 */
import { ApiError, ForbiddenError, NotFoundError } from "@/components/clients/exceptions";

const ID = "11111111-1111-4111-8111-111111111111";
const DAY = "2026-12-14";
const request = { id: "r1", userId: ID, policyId: "pol1", status: "PENDING", startDate: DAY, endDate: DAY, requestedAmount: 1, unit: "DAYS" };

const policies = jest.fn();
const getUser = jest.fn();
const getFields = jest.fn();
const getTeam = jest.fn();
jest.mock("@/api/modules/timeOff/timeOffPolicies/services", () => ({ hrisTimeOffPoliciesService: { list: () => policies() } }));
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({ hrisApiUsersService: { getUser: () => getUser(), getFields: () => getFields() } }));
jest.mock("@/api/modules/teams/services", () => ({ hrisTeamsService: { getById: () => getTeam() } }));
jest.mock("@/api/modules/calendar/services", () => ({
  hrisCompanyCalendarService: { people: async () => ({ users: [], nextCursor: null }), absences: async () => [] },
}));
jest.mock("@/api/modules/timeOff/timeOffRequests/services", () => ({ hrisTimeOffRequestsService: { listAwaitingMe: async () => [request] } }));
jest.mock("@/api/modules/notifications/services", () => ({
  hrisNotificationsService: {
    waitingOnMe: async () => ({
      count: 3, requests: [request], envelopes: [], agreements: [], hours: null,
      tasks: [{ id: "t1", title: "Order a laptop", subject: { id: ID, name: null }, dueDate: DAY }, { id: "t2", title: "Water the plants", subject: null, dueDate: DAY }],
    }),
  },
}));
jest.mock("@/api/modules/roles/services/hrisRolesService/hrisApiRolesService", () => ({
  hrisApiRolesService: {
    getRoles: async () => [{ id: ID, name: "HR", archived: false }],
    getRolePermissions: async () => ({ permissions: [] }),
    getRoleFieldAccess: async () => ({ fields: [{ fieldId: "attr:1", viewScopes: ["COMPANY"], editScopes: [], manageScopes: [] }] }),
  },
}));
jest.mock("@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService", () => ({
  hrisUserRolesService: { getRoleUsers: async () => ({ items: [] }) },
}));

import { runOperation } from "../registry";

const refused = new ForbiddenError("no", { status: 403, code: "E00403" });
const down = new ApiError("down", { status: 500 });

const staffing = { teamId: ID, from: DAY, to: DAY };
/** What each reads beside its answer: with no right to it, that part alone is hidden. */
const READS: [string, Record<string, unknown>, jest.Mock][] = [
  ["list_requests_awaiting_me", {}, policies],
  ["list_requests_awaiting_me", {}, getUser],
  ["list_waiting_on_me", {}, policies],
  ["list_waiting_on_me", {}, getUser],
  ["get_team_staffing", staffing, getTeam],
  ["get_role", { roleId: ID }, getFields],
];

beforeEach(() => {
  jest.spyOn(console, "error").mockImplementation(() => undefined);
  policies.mockResolvedValue([{ id: "pol1", name: "Annual leave", leaveTypeCategory: "VACATION" }]);
  getUser.mockResolvedValue({ firstName: "Ann", lastName: "Lee" });
  getFields.mockResolvedValue([{ id: "attr:1", label: "T-shirt size" }]);
  getTeam.mockResolvedValue({ id: ID, name: "Payroll" });
});

describe("a read beside the answer", () => {
  it.each(READS)("of %s %j is hidden when it is refused, and an error when it failed", async (name, args, read) => {
    read.mockRejectedValue(refused);
    const hidden = await runOperation("mcp", name, args);
    expect(hidden).not.toHaveProperty("error");
    expect(JSON.stringify(hidden)).toContain("notVisibleToYou");
    read.mockRejectedValue(down);
    expect(await runOperation("mcp", name, args)).toHaveProperty("error");
  });

  it("costs nobody the list when the one who asked is gone", async () => {
    getUser.mockRejectedValue(new NotFoundError("gone", { status: 404 }));
    expect(await runOperation("mcp", "list_requests_awaiting_me", {})).toMatchObject({ items: [{ personName: "notVisibleToYou" }] });
  });
});

it("list_waiting_on_me tells a hidden person from nobody", async () => {
  const out = await runOperation("mcp", "list_waiting_on_me", {});
  expect(out).toMatchObject({ tasks: { items: [{ about: "notVisibleToYou" }, { about: null }] } });
});
