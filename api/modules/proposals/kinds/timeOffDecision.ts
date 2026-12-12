import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import type { EmployeeTimeOffBalance } from "@/models/timeOff";
import { phrase } from "@/models/proposals/proposalWords";
import type { ProposalChange } from "../dto";
import type { ProposalKind } from "./proposalKind";

export type TimeOffDecisionArgs = { requestId: string; decision: "APPROVE" | "REJECT"; comment?: string };

/**
 * Approving moves the days from "waiting" into the ledger; rejecting hands back what the request reserved. Either way
 * the row says what the balance is left with.
 */
const balanceRow = (
  name: ProposalChange["name"],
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
    const nextAmount = request.nextPeriodAmount ?? 0;
    const changes: ProposalChange[] = [
      {
        name: phrase("row.dates"),
        from: "",
        to: phrase("value.datesAmount", {
          dates: { dates: [request.startDate, request.endDate] },
          unit: ctx.workingDays ? "working" : "calendar",
          count: request.requestedAmount,
        }),
      },
      {
        name: phrase("row.status"),
        from: phrase("value.status", { status: request.status }),
        to: phrase("value.status", { status: decision === "APPROVE" ? "APPROVED" : "REJECTED" }),
      },
    ];
    if (ctx.balance) {
      changes.push(balanceRow(phrase("row.balance", { hasPolicy: "no", policy: "" }), ctx.balance, request.requestedAmount - nextAmount, decision));
    }
    if (ctx.nextBalance && nextAmount > 0) {
      const name = phrase("row.balanceFrom", { hasPolicy: "no", policy: "", date: { date: ctx.nextBalance.periodStart } });
      changes.push(balanceRow(name, ctx.nextBalance, nextAmount, decision));
    }
    const warnings = decision === "APPROVE" && ctx.shortBalance ? [phrase("warning.approveBelowZero")] : [];
    return {
      title: phrase("title.timeOffDecision", {
        decision,
        hasType: ctx.leaveTypeName ? "yes" : "no",
        type: ctx.leaveTypeName ?? "",
        hasName: ctx.requesterName ? "yes" : "no",
        name: ctx.requesterName ?? "",
      }),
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
