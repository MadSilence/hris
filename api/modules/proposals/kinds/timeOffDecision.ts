import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import type { EmployeeTimeOffBalance } from "@/models/timeOff";
import type { ProposalChange } from "../dto";
import type { ProposalKind } from "./proposalKind";

export type TimeOffDecisionArgs = { requestId: string; decision: "APPROVE" | "REJECT"; comment?: string };

const range = (start: string, end: string) => (start === end ? start : `${start} – ${end}`);

const status = (s: string) => s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, " ");

/**
 * Approving moves the days from "waiting" into the ledger; rejecting hands back what the request reserved. Either way
 * the row says what the balance is left with.
 */
const balanceRow = (
  name: string,
  balance: EmployeeTimeOffBalance,
  amount: number,
  decision: TimeOffDecisionArgs["decision"],
): ProposalChange =>
  decision === "APPROVE"
    ? { name, from: String(balance.currentBalance), to: String(balance.currentBalance - amount) }
    : { name, from: String(balance.availableBalance), to: String(balance.availableBalance + amount) };

/** One decision on a request that waits on the reader, through the approver's ordinary approve and reject. */
export const timeOffDecisionKind: ProposalKind<TimeOffDecisionArgs> = {
  operation: "propose_time_off_decision",
  preview: async ({ requestId, decision }) => {
    const ctx = await hrisTimeOffRequestsService.getDecisionContext(requestId);
    const { request } = ctx;
    const who = ctx.requesterName ?? "a colleague";
    const what = ctx.leaveTypeName ? ctx.leaveTypeName.toLowerCase() : "time off";
    const nextAmount = request.nextPeriodAmount ?? 0;
    const unit = `${ctx.workingDays ? "working day" : "day"}${request.requestedAmount === 1 ? "" : "s"}`;
    const changes: ProposalChange[] = [
      { name: "Dates", from: "", to: `${range(request.startDate, request.endDate)} (${request.requestedAmount} ${unit})` },
      { name: "Status", from: status(request.status), to: decision === "APPROVE" ? "Approved" : "Rejected" },
    ];
    if (ctx.balance) changes.push(balanceRow("Balance", ctx.balance, request.requestedAmount - nextAmount, decision));
    if (ctx.nextBalance && nextAmount > 0) {
      changes.push(balanceRow(`Balance from ${ctx.nextBalance.periodStart}`, ctx.nextBalance, nextAmount, decision));
    }
    const warnings = decision === "APPROVE" && ctx.shortBalance ? ["Approving takes the balance below zero."] : [];
    return {
      title: `${decision === "APPROVE" ? "Approve" : "Reject"} ${what} for ${who}`,
      changes,
      warnings,
      ...(ctx.awaitingYou ? {} : { blocked: "This request is not waiting for your decision." }),
      fingerprint: JSON.stringify({
        status: request.status,
        dates: [request.startDate, request.endDate, request.startPart, request.endPart],
        amount: request.requestedAmount,
        awaitingYou: ctx.awaitingYou,
        balance: ctx.balance ? [ctx.balance.currentBalance, ctx.balance.pendingBalance] : null,
        nextBalance: ctx.nextBalance ? [ctx.nextBalance.currentBalance, ctx.nextBalance.pendingBalance] : null,
      }),
    };
  },
  apply: ({ requestId, decision, comment }) =>
    decision === "APPROVE"
      ? hrisTimeOffRequestsService.approve(requestId)
      : hrisTimeOffRequestsService.reject(requestId, comment ? { comment } : {}),
  // Approving takes no comment on the approve endpoint, so only a rejection offers the field.
  edit: async ({ decision, comment }) => (decision === "REJECT" ? { kind: "comment", text: comment ?? "" } : null),
  takesComment: true,
};
