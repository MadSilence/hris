import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { WITHHELD } from "@/api/modules/operations/healthScope";
import { NOT_VISIBLE } from "@/api/modules/operations/operation";
import { policyNames } from "@/api/modules/operations/read/names";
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
    const [ctx, policyName] = await Promise.all([hrisTimeOffRequestsService.getDecisionContext(requestId), policyNames()]);
    const { request } = ctx;
    const policy = policyName(request.policyId);
    // This text is kept with the conversation and read by the model: a private type stays on the approver's own
    // screen, and so does a health-related one the company has not allowed, or one nobody can tell is not.
    const type = ctx.privateLeave || policy === WITHHELD || policy === NOT_VISIBLE ? "" : ctx.leaveTypeName ?? "";
    const later = request.laterParts ?? [];
    const laterAmount = later.reduce((sum, part) => sum + part.amount, 0);
    const changes: ProposalChange[] = [
      {
        name: phrase("row.dates"),
        from: "",
        to: phrase("value.datesAmount", {
          dates: { dates: [request.startDate, request.endDate] },
          unit: request.unit === "HOURS" ? "hours" : ctx.workingDays ? "working" : "calendar",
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
      changes.push(balanceRow(phrase("row.balance", { hasPolicy: "no", policy: "" }), ctx.balance, request.requestedAmount - laterAmount, decision));
    }
    (ctx.laterBalances ?? []).forEach((balance, i) => {
      const name = phrase("row.balanceFrom", { hasPolicy: "no", policy: "", date: { date: balance.periodStart } });
      changes.push(balanceRow(name, balance, later[i]?.amount ?? 0, decision));
    });
    const otherRules = (ctx.brokenRules ?? []).some((one) => one.rule !== "BALANCE");
    const warnings = decision !== "APPROVE" ? [] : [
      ...(ctx.shortBalance ? [phrase("warning.approveBelowZero")] : []),
      ...(otherRules ? [phrase("warning.approveAgainstPolicy")] : []),
    ];
    return {
      title: phrase("title.timeOffDecision", {
        decision,
        hasType: type ? "yes" : "no",
        type,
        hasName: ctx.requesterName ? "yes" : "no",
        name: ctx.requesterName ?? "",
      }),
      changes,
      warnings,
      ...(ctx.awaitingYou ? {} : { blocked: "This request is not waiting for your decision." }),
      fingerprint: JSON.stringify({
        status: request.status,
        dates: [request.startDate, request.endDate, request.startPart, request.endPart, request.fromHour ?? null, request.toHour ?? null],
        amount: request.requestedAmount,
        awaitingYou: ctx.awaitingYou,
        broken: (ctx.brokenRules ?? []).map((one) => [one.rule, one.limit ?? null, one.actual ?? null]),
        balance: ctx.balance ? [ctx.balance.currentBalance, ctx.balance.pendingBalance] : null,
        laterBalances: (ctx.laterBalances ?? []).map((b) => [b.currentBalance, b.pendingBalance]),
      }),
    };
  },
  apply: async ({ requestId, decision, comment }) => {
    if (decision === "REJECT") return hrisTimeOffRequestsService.reject(requestId, comment ? { comment } : {});
    // The card warned about each of them, and a request changed since it was drawn fails the fingerprint.
    const { request, shortBalance, brokenRules } = await hrisTimeOffRequestsService.getDecisionContext(requestId);
    return hrisTimeOffRequestsService.approve(requestId, {
      version: request.version, acceptShortBalance: shortBalance, acceptRuleBreaks: shortBalance || Boolean(brokenRules?.length),
    });
  },
  // Approving takes no comment on the approve endpoint, so only a rejection offers the field.
  edit: async ({ decision, comment }) => (decision === "REJECT" ? { kind: "comment", text: comment ?? "" } : null),
  takesComment: true,
};
