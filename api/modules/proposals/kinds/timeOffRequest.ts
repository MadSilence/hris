import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { hrisEmployeeTimeOffBalancesService } from "@/api/modules/timeOff/employeeTimeOffBalances/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { TimeOffRequestStatus, type TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto";
import { TimeOffRuleBreaks } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto/TimeOffRuleBreaks";
import { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCountingMode";
import { policyNames } from "@/api/modules/operations/read/names";
import { NOT_VISIBLE } from "@/api/modules/operations/operation";
import { WITHHELD } from "@/api/modules/operations/healthScope";
import { displayName } from "@/models/user/personName";
import { phrase } from "@/models/proposals/proposalWords";
import type { ProposalChange } from "../dto";
import type { ProposalKind } from "./proposalKind";

export type TimeOffRequestArgs = {
  personId: string;
  assignmentId: string;
  startDate: string;
  endDate: string;
  startPart?: TimeOffDayPart;
  endPart?: TimeOffDayPart;
  fromHour?: number;
  toHour?: number;
  reason?: string;
};

const unitOf = ({ unit, countingMode }: { unit?: string | null; countingMode: TimeOffPolicyCountingMode }) =>
  unit === "HOURS" ? "hours" : countingMode === TimeOffPolicyCountingMode.WorkingDays ? "working" : "calendar";

const hoursIn = ({ fromHour, toHour }: Pick<TimeOffRequestArgs, "fromHour" | "toHour">) => ({
  ...(fromHour !== undefined ? { fromHour } : {}),
  ...(toHour !== undefined ? { toHour } : {}),
});

const HOLDING = [TimeOffRequestStatus.Pending, TimeOffRequestStatus.Approved, TimeOffRequestStatus.CancellationPending];

/** A new leave request, created as the reader through the ordinary create endpoint. */
export const timeOffRequestKind: ProposalKind<TimeOffRequestArgs> = {
  operation: "propose_time_off_request",
  preview: async ({ personId, assignmentId, startDate, endDate, startPart, endPart, fromHour, toHour }) => {
    const [person, duration, overlaps, own, balances, policyName] = await Promise.all([
      hrisApiUsersService.getUser(personId),
      hrisTimeOffRequestsService.previewDuration(assignmentId, startDate, endDate, { startPart, endPart, ...hoursIn({ fromHour, toHour }) }),
      hrisTimeOffRequestsService.listOverlaps(personId, startDate, endDate),
      hrisTimeOffRequestsService.listByUserId(personId),
      hrisEmployeeTimeOffBalancesService.listByUserId(personId),
      policyNames(),
    ]);
    const mine = balances.filter((b) => b.assignmentId === assignmentId);
    const named = mine[0] ? policyName(mine[0].policyId) : null;
    // A policy the reader may not name, or a sick-leave name withheld, is not written on the card.
    const policy = named && named !== NOT_VISIBLE && named !== WITHHELD ? named : null;
    const hasPolicy = policy ? "yes" : "no";
    // A range across the period boundary is charged to each period separately.
    const parts = duration.periods?.length
      ? duration.periods.map((p) => ({ periodStart: p.periodStart, amount: p.amount }))
      : [{ periodStart: null, amount: duration.amount }];
    const changes: ProposalChange[] = [
      { name: phrase("row.dates"), from: "", to: phrase("value.date", { date: { dates: [startDate, endDate] } }) },
      {
        name: phrase("row.duration"),
        from: "",
        to: phrase("value.amount", { unit: unitOf(duration), count: duration.amount }),
      },
    ];
    const warnings: ProposalChange["name"][] = [];
    const charged: string[] = [];
    for (const part of parts) {
      const balance = part.periodStart
        ? mine.find((b) => b.periodStart === part.periodStart)
        : mine.find((b) => b.periodStart <= startDate && (b.periodEnd === null || b.periodEnd >= startDate));
      if (!balance) continue;
      const after = balance.availableBalance - part.amount;
      charged.push(`${balance.id}:${balance.availableBalance}`);
      changes.push({
        name:
          parts.length > 1
            ? phrase("row.balanceFrom", { hasPolicy, policy: policy ?? "", date: { date: balance.periodStart } })
            : phrase("row.balance", { hasPolicy, policy: policy ?? "" }),
        from: String(balance.availableBalance),
        to: String(after),
      });
      if (after < 0) warnings.push(phrase("warning.belowZero"));
    }
    if (duration.asksAnyway) warnings.push(phrase("warning.approveAgainstPolicy"));
    const stopped = duration.ruleBreaks === TimeOffRuleBreaks.Stop && Boolean(duration.brokenRules?.length);
    if (duration.amount === 0) warnings.push(phrase("warning.nothingToTake"));
    // The overlap endpoint names colleagues only. Whether the halves meet and whether the policy allows it stays Java's
    // to decide at Apply; the card only says the dates are already taken.
    const clash = own
      .filter((r) => HOLDING.includes(r.status) && r.startDate <= endDate && r.endDate >= startDate)
      .map((r) => `${r.id}:${r.startDate}:${r.endDate}:${r.status}`)
      .sort();
    if (clash.length > 0) warnings.push(phrase("warning.alreadyOff"));
    for (const o of overlaps) {
      warnings.push(phrase("warning.alsoOff", { name: displayName(o), dates: { dates: [o.startDate, o.endDate] } }));
    }
    return {
      title: phrase("title.timeOffRequest", { hasPolicy, policy: policy ?? "", name: displayName(person) }),
      changes,
      warnings,
      ...(stopped ? { blocked: "These days go against the policy, and it takes no such requests." } : {}),
      fingerprint: JSON.stringify({
        amount: duration.amount,
        broken: (duration.brokenRules ?? []).map((one) => [one.rule, one.limit ?? null, one.actual ?? null]),
        charged: charged.sort(),
        overlaps: overlaps.map((o) => `${o.userId}:${o.startDate}:${o.endDate}:${o.status}`).sort(),
        clash,
      }),
    };
  },
  apply: async ({ assignmentId, startDate, endDate, startPart, endPart, fromHour, toHour, reason }) => {
    // The card warned about it, and rules broken since then fail the fingerprint.
    const parts = { startPart, endPart, ...hoursIn({ fromHour, toHour }) };
    const { asksAnyway } = await hrisTimeOffRequestsService.previewDuration(assignmentId, startDate, endDate, parts);
    const created = await hrisTimeOffRequestsService.create({
      assignmentId,
      startDate,
      endDate,
      reason: reason ?? null,
      ...(startPart ? { startPart } : {}),
      ...(endPart ? { endPart } : {}),
      ...hoursIn({ fromHour, toHour }),
      ...(asksAnyway ? { askAnyway: true } : {}),
    });
    return { ...created, approverName: await firstApprover(assignmentId, asksAnyway) };
  },
  edit: async ({ personId, assignmentId, startDate, endDate, startPart, endPart, fromHour, toHour, reason }) => {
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
      ...hoursIn({ fromHour, toHour }),
      ...(reason ? { reason } : {}),
    };
  },
};

/**
 * Who the request went to, the way the request window names them. The request is already filed when this is asked, so
 * a lookup that fails only leaves the record line without a name.
 */
const firstApprover = async (assignmentId: string, againstPolicy = false): Promise<string | null> => {
  try {
    const preview = await hrisTimeOffRequestsService.previewApprovers(assignmentId, againstPolicy);
    return preview.deciders[0]?.name ?? null;
  } catch {
    return null;
  }
};
