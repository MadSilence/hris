import { partialMock } from "@/test/types";
import type { EmployeeTimeOffBalance, TimeOffDecisionContext, TimeOffRequest } from "@/models/timeOff";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";

const getDecisionContext = jest.fn();
const approve = jest.fn();
const reject = jest.fn();
jest.mock("@/api/modules/timeOff/timeOffRequests/services", () => ({
  hrisTimeOffRequestsService: {
    getDecisionContext: (...a: unknown[]) => getDecisionContext(...a),
    approve: (...a: unknown[]) => approve(...a),
    reject: (...a: unknown[]) => reject(...a),
  },
}));

import { timeOffDecisionKind } from "./timeOffDecision";
import { summaryInEnglish } from "../english";
/** The card as its English reader sees it: the model, and an outside client. */
const shownPreview = async (args: Parameters<typeof timeOffDecisionKind.preview>[0]) => {
  const preview = await timeOffDecisionKind.preview(args);
  return { ...preview, ...summaryInEnglish(preview) };
};

const context = (over: Partial<TimeOffDecisionContext> = {}) =>
  partialMock<TimeOffDecisionContext>({
    request: partialMock<TimeOffRequest>({
      id: "r1",
      status: TimeOffRequestStatus.Pending,
      startDate: "2026-07-13",
      endDate: "2026-07-14",
      requestedAmount: 2,
    }),
    requesterName: "Ann Lee",
    leaveTypeName: "Vacation",
    workingDays: true,
    balance: partialMock<EmployeeTimeOffBalance>({ currentBalance: 10, pendingBalance: 2, availableBalance: 8 }),
    awaitingYou: true,
    shortBalance: false,
    brokenRules: [],
    ...over,
  });

beforeEach(() => jest.clearAllMocks());

describe("propose_time_off_decision", () => {
  it("shows the request and the balance an approval leaves", async () => {
    getDecisionContext.mockResolvedValue(context());
    const preview = await shownPreview({ requestId: "r1", decision: "APPROVE" });
    expect(preview.title).toBe("Approve Vacation for Ann Lee");
    expect(preview.changes).toEqual([
      { name: "Dates", from: "", to: "2026-07-13 – 2026-07-14 (2 working days)" },
      { name: "Status", from: "Pending", to: "Approved" },
      { name: "Balance", from: "10", to: "8" },
    ]);
    expect(preview.blocked).toBeUndefined();
  });

  it("says one day in the singular", async () => {
    getDecisionContext.mockResolvedValue(
      context({ request: partialMock<TimeOffRequest>({ ...context().request, endDate: "2026-07-13", requestedAmount: 1 }) }),
    );
    const preview = await shownPreview({ requestId: "r1", decision: "REJECT" });
    expect(preview.changes[0]).toEqual({ name: "Dates", from: "", to: "2026-07-13 (1 working day)" });
  });

  it("a rejection hands the reserved days back", async () => {
    getDecisionContext.mockResolvedValue(context());
    const preview = await shownPreview({ requestId: "r1", decision: "REJECT" });
    expect(preview.changes[2]).toEqual({ name: "Balance", from: "8", to: "10" });
  });

  it("is blocked when the request does not wait on the reader", async () => {
    getDecisionContext.mockResolvedValue(context({ awaitingYou: false }));
    const preview = await shownPreview({ requestId: "r1", decision: "APPROVE" });
    expect(preview.blocked).toBe("This request is not waiting for your decision.");
  });

  it("warns about every rule it goes against, and approves only what the card said", async () => {
    getDecisionContext.mockResolvedValue(context());
    const clean = await shownPreview({ requestId: "r1", decision: "APPROVE" });
    getDecisionContext.mockResolvedValue(context({ brokenRules: [{ rule: "NOTICE", limit: 14, actual: 4, unit: "DAYS" }] }));
    const flagged = await shownPreview({ requestId: "r1", decision: "APPROVE" });
    expect(clean.warnings).toEqual([]);
    expect(flagged.warnings).toEqual(["The request goes against the policy."]);
    expect(flagged.fingerprint).not.toBe(clean.fingerprint);
    expect((await shownPreview({ requestId: "r1", decision: "REJECT" })).warnings).toEqual([]);
    await timeOffDecisionKind.apply({ requestId: "r1", decision: "APPROVE" });
    expect(approve).toHaveBeenLastCalledWith("r1", expect.objectContaining({ acceptShortBalance: false, acceptRuleBreaks: true }));
  });

  it("goes stale when the request was answered meanwhile", async () => {
    getDecisionContext.mockResolvedValue(context());
    const before = (await shownPreview({ requestId: "r1", decision: "APPROVE" })).fingerprint;
    getDecisionContext.mockResolvedValue(
      context({ request: partialMock<TimeOffRequest>({ ...context().request, status: TimeOffRequestStatus.Approved }) }),
    );
    expect((await shownPreview({ requestId: "r1", decision: "APPROVE" })).fingerprint).not.toBe(before);
  });

  it("applies through approve, or reject with the comment", async () => {
    const asked = context();
    getDecisionContext.mockResolvedValue({ ...asked, request: { ...asked.request, version: 7 }, shortBalance: true });
    await timeOffDecisionKind.apply({ requestId: "r1", decision: "APPROVE" });
    expect(approve).toHaveBeenCalledWith("r1", { version: 7, acceptShortBalance: true, acceptRuleBreaks: true });
    await timeOffDecisionKind.apply({ requestId: "r1", decision: "REJECT", comment: "Busy week" });
    expect(reject).toHaveBeenCalledWith("r1", { comment: "Busy week" });
  });

  it("offers the comment field on a rejection only, filled with the drafted comment", async () => {
    expect(await timeOffDecisionKind.edit?.({ requestId: "r1", decision: "REJECT", comment: "Busy week" })).toEqual({
      kind: "comment",
      text: "Busy week",
    });
    expect(await timeOffDecisionKind.edit?.({ requestId: "r1", decision: "APPROVE" })).toBeNull();
  });
});
