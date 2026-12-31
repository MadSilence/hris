import { partialMock } from "@/test/types";
import type { User } from "@/models/user/User";
import type { EmployeeTimeOffBalance } from "@/models/timeOff";
import { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCountingMode";
import { TimeOffDayPart, TimeOffRequestStatus, type TimeOffOverlapDTO } from "@/api/modules/timeOff/timeOffRequests/dto";

const previewDuration = jest.fn();
const listOverlaps = jest.fn();
const listRequests = jest.fn();
const create = jest.fn();
const previewApprovers = jest.fn();
const listByUserId = jest.fn();
const getUser = jest.fn();
const callerId = jest.fn();
jest.mock("@/api/clients/hrisApiClient/callerId", () => ({ callerId: () => callerId() }));
jest.mock("@/api/modules/timeOff/timeOffRequests/services", () => ({
  hrisTimeOffRequestsService: {
    previewDuration: (...a: unknown[]) => previewDuration(...a),
    listOverlaps: (...a: unknown[]) => listOverlaps(...a),
    listByUserId: (...a: unknown[]) => listRequests(...a),
    create: (...a: unknown[]) => create(...a),
    previewApprovers: (...a: unknown[]) => previewApprovers(...a),
  },
}));
jest.mock("@/api/modules/timeOff/employeeTimeOffBalances/services", () => ({
  hrisEmployeeTimeOffBalancesService: { listByUserId: (...a: unknown[]) => listByUserId(...a) },
}));
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({
  hrisApiUsersService: { getUser: (...a: unknown[]) => getUser(...a) },
}));
jest.mock("@/api/modules/operations/read/names", () => ({
  policyNames: async () => (id: string) => (id === "policy" ? "Annual leave" : "notVisibleToYou"),
}));

import { timeOffRequestKind } from "./timeOffRequest";
import { summaryInEnglish } from "../english";
/** The card as its English reader sees it: the model, and an outside client. */
const shownPreview = async (args: Parameters<typeof timeOffRequestKind.preview>[0]) => {
  const preview = await timeOffRequestKind.preview(args);
  return { ...preview, ...summaryInEnglish(preview) };
};

const args = { personId: "ann", assignmentId: "assignment", startDate: "2026-07-13", endDate: "2026-07-17" };

const balance = (available: number) =>
  partialMock<EmployeeTimeOffBalance>({
    id: "balance",
    assignmentId: "assignment",
    policyId: "policy",
    periodStart: "2026-01-01",
    periodEnd: "2026-12-31",
    availableBalance: available,
  });

const overlap = partialMock<TimeOffOverlapDTO>({
  userId: "bob",
  firstName: "Bob",
  lastName: "Ray",
  startDate: "2026-07-14",
  endDate: "2026-07-15",
  status: TimeOffRequestStatus.Approved,
  teamName: "Design",
});

beforeEach(() => {
  jest.clearAllMocks();
  callerId.mockResolvedValue("ann");
  previewApprovers.mockResolvedValue({ deciders: [{ userId: "s", name: "Sarah Wilson", avatarUrl: "/sarah.png" }] });
  getUser.mockResolvedValue(partialMock<User>({ id: "ann", firstName: "Ann", lastName: "Lee" }));
  previewDuration.mockResolvedValue({ amount: 5, countingMode: TimeOffPolicyCountingMode.WorkingDays });
  listOverlaps.mockResolvedValue([overlap]);
  listByUserId.mockResolvedValue([balance(12)]);
  listRequests.mockResolvedValue([]);
});

describe("propose_time_off_request", () => {
  it("warns when the person already has time off on these dates, and goes stale when that changes", async () => {
    listRequests.mockResolvedValue([
      { id: "r1", startDate: "2026-07-15", endDate: "2026-07-15", status: TimeOffRequestStatus.Pending },
      { id: "r2", startDate: "2026-07-16", endDate: "2026-07-16", status: TimeOffRequestStatus.Rejected },
    ]);
    const first = await shownPreview(args);
    expect(first.warnings).toContain("You already have time off on some of these dates; it may not be sent.");

    listRequests.mockResolvedValue([]);
    const second = await shownPreview(args);
    expect(second.warnings).not.toContain("You already have time off on some of these dates; it may not be sent.");
    expect(second.fingerprint).not.toBe(first.fingerprint);
  });

  it("shows the dates, the days charged, the balance before and after, and who else is off", async () => {
    const preview = await shownPreview(args);

    expect(preview.title).toBe("Annual leave request");
    expect(preview.changes).toEqual([
      { name: "Dates", from: "", to: "2026-07-13 – 2026-07-17" },
      { name: "Days", from: "", to: "5 days" },
      { name: "Balance", from: "12 days", to: "7 days" },
      { name: "Approver", from: "", to: "Sarah Wilson" },
    ]);
    expect(preview.warnings).toEqual(["Bob Ray from Design is off 2026-07-14 – 2026-07-15 too."]);
    expect(preview.blocked).toBeUndefined();
  });

  it("shows the reason, which the approver reads as the person's own words", async () => {
    const preview = await shownPreview({ ...args, reason: "My mother is ill" });
    expect(preview.changes.at(-1)).toEqual({ name: "Reason", from: "", to: "My mother is ill" });
  });

  it("warns when the balance would go below zero", async () => {
    listByUserId.mockResolvedValue([{ ...balance(3), lowestAllowed: -1 }]);
    previewDuration.mockResolvedValue({
      amount: 5, countingMode: "WORKING_DAYS", asksAnyway: true, brokenRules: [{ rule: "BALANCE", limit: -1, actual: -2, unit: "DAYS" }],
    });
    const preview = await shownPreview(args);
    expect(preview.changes).toContainEqual({ name: "Balance", from: "3 days", to: "−2 days" });
    expect(preview.warnings).toEqual([
      "This takes you 2 days below zero. Your policy allows up to 1.",
      "Bob Ray from Design is off 2026-07-14 – 2026-07-15 too.",
    ]);
    listByUserId.mockResolvedValue([{ ...balance(3), lowestAllowed: 0 }]);
    expect((await shownPreview(args)).warnings[0]).toBe("This takes you 2 days below zero. Your policy does not allow that.");
  });

  it("names the person when the request is for somebody else, and the holidays that cost nothing", async () => {
    callerId.mockResolvedValue("boss");
    listByUserId.mockResolvedValue([balance(3)]);
    previewDuration.mockResolvedValue({ amount: 4, countingMode: "WORKING_DAYS", freeHolidays: ["2026-07-14"] });
    const preview = await shownPreview(args);
    expect(preview.title).toBe("Annual leave request for Ann Lee");
    expect(preview.changes[1]).toEqual({ name: "Days", from: "", to: "4 days · 2026-07-14 is a holiday" });
    expect(preview.warnings[0]).toBe("This takes Ann Lee 1 day below zero.");
  });

  it("fingerprints the balance and the overlaps, so a moved balance makes the card stale", async () => {
    const before = (await shownPreview(args)).fingerprint;
    expect((await shownPreview(args)).fingerprint).toBe(before);
    listByUserId.mockResolvedValue([balance(10)]);
    expect((await shownPreview(args)).fingerprint).not.toBe(before);
  });

  it("warns that the days go against the policy, and sends them as asked anyway", async () => {
    const broken = { brokenRules: [{ rule: "NOTICE", limit: 14, actual: 4, unit: "DAYS" }] };
    getUser.mockResolvedValue(partialMock<User>({ id: "ann", firstName: "Ann", lastName: "Lee" }));
    listOverlaps.mockResolvedValue([]);
    listRequests.mockResolvedValue([]);
    listByUserId.mockResolvedValue([balance(20)]);
    previewDuration.mockResolvedValue({ amount: 5, countingMode: "WORKING_DAYS", ruleBreaks: "ASK_ANYWAY", asksAnyway: true, ...broken });
    expect((await shownPreview(args)).warnings).toEqual(["The request is outside the policy"]);
    create.mockResolvedValue({ id: "new" });
    previewApprovers.mockResolvedValue({ deciders: [] });
    await timeOffRequestKind.apply(args);
    expect(create).toHaveBeenLastCalledWith(expect.objectContaining({ askAnyway: true }));
    expect(previewApprovers).toHaveBeenLastCalledWith("assignment", true);

    previewDuration.mockResolvedValue({ amount: 5, countingMode: "WORKING_DAYS", ruleBreaks: "STOP", asksAnyway: false, ...broken });
    expect((await shownPreview(args)).blocked).toBeTruthy();
  });

  it("applies through the create endpoint with the stored arguments", async () => {
    previewDuration.mockResolvedValue({ amount: 5, countingMode: "WORKING_DAYS" });
    await timeOffRequestKind.apply({ ...args, startPart: TimeOffDayPart.SecondHalf, reason: "Summer" });
    expect(create).toHaveBeenCalledWith({
      assignmentId: "assignment",
      startDate: "2026-07-13",
      endDate: "2026-07-17",
      reason: "Summer",
      startPart: TimeOffDayPart.SecondHalf,
    });
  });

  it("says whom the sent request went to, and only leaves the name out when that cannot be read", async () => {
    previewDuration.mockResolvedValue({ amount: 5, countingMode: "WORKING_DAYS" });
    create.mockResolvedValue({ id: "new", coverageWarningDays: [] });
    previewApprovers.mockResolvedValue({ deciders: [{ userId: "s", name: "Sarah Wilson", avatarUrl: null }] });
    expect(await timeOffRequestKind.apply(args)).toEqual({ id: "new", coverageWarningDays: [], approverName: "Sarah Wilson" });
    previewApprovers.mockRejectedValue(new Error("down"));
    expect(await timeOffRequestKind.apply(args)).toMatchObject({ id: "new", approverName: null });
  });

  it("opens the draft in the request window with its own values", async () => {
    getUser.mockResolvedValue(partialMock<User>({ id: "ann", firstName: "Ann", lastName: "Lee" }));
    expect(await timeOffRequestKind.edit?.({ ...args, endPart: TimeOffDayPart.FirstHalf })).toEqual({
      kind: "timeOffRequest",
      personId: "ann",
      personName: "Ann Lee",
      assignmentId: "assignment",
      startDate: "2026-07-13",
      endDate: "2026-07-17",
      endPart: TimeOffDayPart.FirstHalf,
    });
  });
});
