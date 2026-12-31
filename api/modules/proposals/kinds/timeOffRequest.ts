import { callerId } from "@/api/clients/hrisApiClient/callerId";
import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { hrisEmployeeTimeOffBalancesService } from "@/api/modules/timeOff/employeeTimeOffBalances/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { TimeOffRequestStatus, type TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto";
import { TimeOffRuleBreaks } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto/TimeOffRuleBreaks";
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

/** An amount of leave in the policy's unit; a balance may be below zero. */
const amountOf = (unit: string, amount: number, holidays: string[] = []) => {
  const exact = Math.round(amount * 100) / 100;
  return phrase("value.days", {
    unit,
    negative: exact < 0 ? "yes" : "no",
    count: Math.abs(exact),
    holidays: holidays.length,
    holiday: holidays[0] ? { date: holidays[0] } : "",
  });
};

const hoursIn = ({ fromHour, toHour }: Pick<TimeOffRequestArgs, "fromHour" | "toHour">) => ({
  ...(fromHour !== undefined ? { fromHour } : {}),
  ...(toHour !== undefined ? { toHour } : {}),
});

const HOLDING = [TimeOffRequestStatus.Pending, TimeOffRequestStatus.Approved, TimeOffRequestStatus.CancellationPending];

/** A new leave request, created as the reader through the ordinary create endpoint. */
export const timeOffRequestKind: ProposalKind<TimeOffRequestArgs> = {
  operation: "propose_time_off_request",
  preview: async ({ personId, assignmentId, startDate, endDate, startPart, endPart, fromHour, toHour, reason }) => {
    const [reader, person, duration, overlaps, booked, balances, policyName] = await Promise.all([
      callerId(),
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
    const approver = await firstApprover(assignmentId, duration.asksAnyway);
    const own = reader === personId ? "yes" : "no";
    const name = displayName(person);
    const unit = duration.unit === "HOURS" ? "hours" : "days";
    // A range across the period boundary is charged to each period separately.
    const parts = duration.periods?.length
      ? duration.periods.map((p) => ({ periodStart: p.periodStart, amount: p.amount }))
      : [{ periodStart: null, amount: duration.amount }];
    const changes: ProposalChange[] = [
      { name: phrase("row.dates"), from: "", to: phrase("value.date", { date: { dates: [startDate, endDate], weekday: true } }) },
      {
        name: phrase("row.days", { unit }),
        from: "",
        to: amountOf(unit, duration.amount, duration.freeHolidays),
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
            ? phrase("row.balanceFrom", { hasPolicy: "no", policy: "", date: { date: balance.periodStart } })
            : phrase("row.balance", { hasPolicy: "no", policy: "" }),
        from: amountOf(unit, balance.availableBalance),
        to: amountOf(unit, after),
      });
      if (after < 0) {
        const lowest = balance.lowestAllowed;
        warnings.push(phrase("warning.takesBelowZero", {
          own,
          name,
          unit,
          count: Math.round(-after * 100) / 100,
          limit: lowest == null ? "none" : lowest < 0 ? "some" : "zero",
          allowed: Math.abs(lowest ?? 0),
        }));
      }
    }
    if (approver) {
      changes.push({ name: phrase("row.approver"), from: "", to: approver.name, face: { avatarUrl: approver.avatarUrl } });
    }
    // The approver reads it as the person's own words, so the person reads it first.
    if (reason) changes.push({ name: phrase("row.reason"), from: "", to: reason });
    // Going below zero already has its own sentence.
    const otherRules = (duration.brokenRules ?? []).some((one) => one.rule !== "BALANCE");
    if (duration.asksAnyway && (otherRules || warnings.length === 0)) warnings.push(phrase("warning.approveAgainstPolicy"));
    const stopped = duration.ruleBreaks === TimeOffRuleBreaks.Stop && Boolean(duration.brokenRules?.length);
    if (duration.amount === 0) warnings.push(phrase("warning.nothingToTake"));
    // The overlap endpoint names colleagues only. Whether the halves meet and whether the policy allows it stays Java's
    // to decide at Apply; the card only says the dates are already taken.
    const clash = booked
      .filter((r) => HOLDING.includes(r.status) && r.startDate <= endDate && r.endDate >= startDate)
      .map((r) => `${r.id}:${r.startDate}:${r.endDate}:${r.status}`)
      .sort();
    if (clash.length > 0) warnings.push(phrase("warning.alreadyOff"));
    for (const o of overlaps) {
      warnings.push(phrase("warning.colleagueOff", {
        name: displayName(o),
        hasTeam: o.teamName ? "yes" : "no",
        team: o.teamName ?? "",
        dates: { dates: [o.startDate, o.endDate] },
      }));
    }
    return {
      title: phrase("title.leaveRequest", { hasPolicy, policy: policy ?? "", own, name }),
      changes,
      warnings,
      ...(stopped ? { blocked: "These days are outside the policy, and it takes no such requests." } : {}),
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
    return { ...created, approverName: (await firstApprover(assignmentId, asksAnyway))?.name ?? null };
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
 * Who the request goes to, the way the request window names them. A lookup that fails only leaves the name out: the
 * card still drafts, and a request already filed is still filed.
 */
const firstApprover = async (assignmentId: string, againstPolicy = false): Promise<{ name: string; avatarUrl: string | null } | null> => {
  try {
    const preview = await hrisTimeOffRequestsService.previewApprovers(assignmentId, againstPolicy);
    return preview.deciders[0] ?? null;
  } catch {
    return null;
  }
};
