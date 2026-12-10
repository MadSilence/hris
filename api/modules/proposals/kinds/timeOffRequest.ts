import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { hrisEmployeeTimeOffBalancesService } from "@/api/modules/timeOff/employeeTimeOffBalances/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { TimeOffRequestStatus, type TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto";
import { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCountingMode";
import { policyNames } from "@/api/modules/operations/read/names";
import { NOT_VISIBLE } from "@/api/modules/operations/operation";
import { WITHHELD } from "@/api/modules/operations/healthScope";
import { displayName } from "@/models/user/personName";
import type { ProposalChange } from "../dto";
import type { ProposalKind } from "./proposalKind";

export type TimeOffRequestArgs = {
  personId: string;
  assignmentId: string;
  startDate: string;
  endDate: string;
  startPart?: TimeOffDayPart;
  endPart?: TimeOffDayPart;
  reason?: string;
};

const days = (amount: number, mode: TimeOffPolicyCountingMode) =>
  `${amount} ${mode === TimeOffPolicyCountingMode.WorkingDays ? "working " : ""}day${amount === 1 ? "" : "s"}`;

const HOLDING = [TimeOffRequestStatus.Pending, TimeOffRequestStatus.Approved, TimeOffRequestStatus.CancellationPending];

const range = (start: string, end: string) => (start === end ? start : `${start} – ${end}`);

/** A new leave request, created as the reader through the ordinary create endpoint. */
export const timeOffRequestKind: ProposalKind<TimeOffRequestArgs> = {
  operation: "propose_time_off_request",
  preview: async ({ personId, assignmentId, startDate, endDate, startPart, endPart }) => {
    const [person, duration, overlaps, own, balances, policyName] = await Promise.all([
      hrisApiUsersService.getUser(personId),
      hrisTimeOffRequestsService.previewDuration(assignmentId, startDate, endDate, { startPart, endPart }),
      hrisTimeOffRequestsService.listOverlaps(personId, startDate, endDate),
      hrisTimeOffRequestsService.listByUserId(personId),
      hrisEmployeeTimeOffBalancesService.listByUserId(personId),
      policyNames(),
    ]);
    const mine = balances.filter((b) => b.assignmentId === assignmentId);
    const named = mine[0] ? policyName(mine[0].policyId) : null;
    // A policy the reader may not name, or a sick-leave name withheld, is not written on the card.
    const policy = named && named !== NOT_VISIBLE && named !== WITHHELD ? named : null;
    const balanceRow = policy ? `${policy} balance` : "Balance";
    // A range across the period boundary is charged to each period separately.
    const parts = duration.periods?.length
      ? duration.periods.map((p) => ({ periodStart: p.periodStart, amount: p.amount }))
      : [{ periodStart: null, amount: duration.amount }];
    const changes: ProposalChange[] = [
      { name: "Dates", from: "", to: range(startDate, endDate) },
      { name: "Duration", from: "", to: days(duration.amount, duration.countingMode) },
    ];
    const warnings: string[] = [];
    const charged: string[] = [];
    for (const part of parts) {
      const balance = part.periodStart
        ? mine.find((b) => b.periodStart === part.periodStart)
        : mine.find((b) => b.periodStart <= startDate && (b.periodEnd === null || b.periodEnd >= startDate));
      if (!balance) continue;
      const after = balance.availableBalance - part.amount;
      charged.push(`${balance.id}:${balance.availableBalance}`);
      changes.push({
        name: `${balanceRow}${parts.length > 1 ? ` from ${balance.periodStart}` : ""}`,
        from: String(balance.availableBalance),
        to: String(after),
      });
      if (after < 0) warnings.push("This takes the balance below zero.");
    }
    if (duration.amount === 0) warnings.push("These dates charge no days: there is nothing to take off.");
    // The overlap endpoint names colleagues only. Whether the halves meet and whether the policy allows it stays Java's
    // to decide at Apply; the card only says the dates are already taken.
    const clash = own
      .filter((r) => HOLDING.includes(r.status) && r.startDate <= endDate && r.endDate >= startDate)
      .map((r) => `${r.id}:${r.startDate}:${r.endDate}:${r.status}`)
      .sort();
    if (clash.length > 0) warnings.push("You already have time off on some of these dates; it may not be sent.");
    for (const o of overlaps) {
      warnings.push(`Also off: ${displayName(o)} (${range(o.startDate, o.endDate)}).`);
    }
    return {
      title: `Request ${policy ?? "time off"} for ${displayName(person)}`,
      changes,
      warnings,
      fingerprint: JSON.stringify({
        amount: duration.amount,
        charged: charged.sort(),
        overlaps: overlaps.map((o) => `${o.userId}:${o.startDate}:${o.endDate}:${o.status}`).sort(),
        clash,
      }),
    };
  },
  apply: async ({ assignmentId, startDate, endDate, startPart, endPart, reason }) => {
    const created = await hrisTimeOffRequestsService.create({
      assignmentId,
      startDate,
      endDate,
      reason: reason ?? null,
      ...(startPart ? { startPart } : {}),
      ...(endPart ? { endPart } : {}),
    });
    return { ...created, approverName: await firstApprover(assignmentId) };
  },
  edit: async ({ personId, assignmentId, startDate, endDate, startPart, endPart, reason }) => {
    const person = await hrisApiUsersService.getUser(personId);
    return {
      kind: "timeOffRequest",
      personId,
      personName: displayName(person) || null,
      assignmentId,
      startDate,
      endDate,
      ...(startPart ? { startPart } : {}),
      ...(endPart ? { endPart } : {}),
      ...(reason ? { reason } : {}),
    };
  },
};

/**
 * Who the request went to, the way the request window names them. The request is already filed when this is asked, so
 * a lookup that fails only leaves the record line without a name.
 */
const firstApprover = async (assignmentId: string): Promise<string | null> => {
  try {
    const preview = await hrisTimeOffRequestsService.previewApprovers(assignmentId);
    return preview.deciders[0]?.name ?? null;
  } catch {
    return null;
  }
};
