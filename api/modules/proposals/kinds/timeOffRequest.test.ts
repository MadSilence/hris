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
});

beforeEach(() => {
  jest.clearAllMocks();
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

    expect(preview.title).toBe("Request Annual leave for Ann Lee");
    expect(preview.changes).toEqual([
      { name: "Dates", from: "", to: "2026-07-13 – 2026-07-17" },
      { name: "Duration", from: "", to: "5 working days" },
      { name: "Annual leave balance", from: "12", to: "7" },
    ]);
    expect(preview.warnings).toEqual(["Also off: Bob Ray (2026-07-14 – 2026-07-15)."]);
    expect(preview.blocked).toBeUndefined();
  });

  it("warns when the balance would go below zero", async () => {
    listByUserId.mockResolvedValue([balance(3)]);
    const preview = await shownPreview(args);
    expect(preview.warnings).toContain("This takes the balance below zero.");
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
    expect((await shownPreview(args)).warnings).toEqual(["The request goes against the policy."]);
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
