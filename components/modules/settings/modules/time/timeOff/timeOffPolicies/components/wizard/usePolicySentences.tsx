"use client";

import { Fragment, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  TimeOffPolicyCarryoverExpiryType,
  TimeOffPolicyCarryoverExpiryUnit,
  TimeOffPolicyCarryoverType,
  TimeOffPolicyCountingMode,
  TimeOffPolicyRenewalType,
  TimeOffPolicyUnit,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffCertificateRequirementType } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import { TimeOffEligibilityReference } from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";
import { useDisplayLanguage, useShortDates } from "@/lib/date";
import { TAG_COLOR_LABELS } from "@/lib/theme/tags";
import { longLeaveOf } from "@/models/timeOff/longLeave";
import { countryName } from "@/models/attribute/managedCatalogs";
import { ownChangesOf } from "./PolicySteps";
import { comesBitByBit, type PolicyWizardValues, type WizardStepId } from "./policyWizardTypes";

export type SentencePart = Exclude<WizardStepId, "check">;

/**
 * A policy's settings in sentences, by step; the set values go through `value`, which draws them as chips. A step with
 * nothing to say (the balance of a policy with no limit) is empty.
 */
export function usePolicySentences(
  v: PolicyWizardValues,
  value: (step: SentencePart, words: ReactNode) => ReactNode,
): Record<SentencePart, ReactNode[]> {
  const t = useTranslations("timeOff.policySentences");
  const tAmount = useTranslations("timeOff.amount");
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  const language = useDisplayLanguage();
  const { unit } = v;
  const num = (text: string) => Number(text) || 0;
  const amount = (text: string) => t("amount", { amount: num(text), unit });
  const chip = (step: SentencePart) => ({ v: (words: ReactNode) => value(step, words) });
  const once = v.renewalType === TimeOffPolicyRenewalType.Manual;
  const calendar = v.countingMode === TimeOffPolicyCountingMode.CalendarDays;
  const added = (rule: PolicyWizardValues["rules"][number]) => v.rules.includes(rule);

  const days: ReactNode[] = [];
  const d = chip("days");
  if (v.forHolidays) days.push(t.rich("days.holidays", d));
  else if (v.unlimitedQuota) {
    days.push(t.rich("days.noLimit", { ...d, counting: v.countingMode }));
    if (v.headsUpAfterDays.trim()) days.push(t.rich("days.headsUp", { ...d, amount: num(v.headsUpAfterDays) }));
  } else {
    const long = longLeaveOf(v, num(v.yearlyQuota));
    const counted = long ? tAmount("long", long) : unit === TimeOffPolicyUnit.Hours
      ? amount(v.yearlyQuota)
      : t("counted", { amount: num(v.yearlyQuota), counting: v.countingMode });
    if (once) days.push(t.rich("days.once", { ...d, counted }));
    else {
      days.push(t.rich("days.limited", {
        ...d, counted, period: v.period, how: comesBitByBit(v) ? v.accrualFrequency : "AT_ONCE",
      }));
      days.push(v.renewalType === TimeOffPolicyRenewalType.Anniversary
        ? t.rich("days.fromStart", d)
        : t.rich("days.fromDate", {
            ...d,
            date: dates.long(new Date(2024, num(v.renewalFixedMonth) - 1, num(v.renewalFixedDay)), { hideYear: true }),
          }));
    }
    if (unit === TimeOffPolicyUnit.Hours && calendar) days.push(t.rich("days.calendar", d));
  }
  if (!v.paid) days.push(t.rich("days.unpaid", d));
  else if (v.paidFirstDays) days.push(t.rich("days.paidFirst", { ...d, amount: num(v.paidFirstDays) }));

  const balance: ReactNode[] = [];
  const b = chip("balance");
  if (v.forHolidays) {
    const law = v.takeLaterTerm === "LAW" ? v.takeLaterLaw : null;
    if (law) {
      balance.push(t.rich("balance.holidayLaw", { ...b, count: law.months, country: countryName(law.countryCode, language) }));
      if (law.others) balance.push(t("balance.holidayOthers"));
    } else if (v.takeLaterTerm === "OWN") balance.push(t.rich("balance.holidayOwn", { ...b, count: num(v.takeLaterMonths) }));
    else balance.push(t.rich("balance.holidayEndless", b));
  } else if (!v.unlimitedQuota) {
    if (!once) {
      const expiry = v.carryoverExpiryType !== TimeOffPolicyCarryoverExpiryType.AfterPeriod
        ? null
        : v.carryoverExpiryUnit === TimeOffPolicyCarryoverExpiryUnit.Days
          ? t("amount", { amount: num(v.carryoverExpiryValue), unit: TimeOffPolicyUnit.Days })
          : v.carryoverExpiryUnit === TimeOffPolicyCarryoverExpiryUnit.Years
            ? t("yearCount", { amount: num(v.carryoverExpiryValue) })
            : t("monthCount", { amount: num(v.carryoverExpiryValue) });
      if (v.carryoverType === TimeOffPolicyCarryoverType.None) balance.push(t.rich("balance.gone", { ...b, unit }));
      else {
        const moved = v.carryoverType === TimeOffPolicyCarryoverType.Limited
          ? t("balance.upTo", { amount: amount(v.carryoverLimit) })
          : t("balance.all", { unit });
        balance.push(expiry ? t.rich("balance.movesAndExpires", { ...b, moved, expiry }) : t.rich("balance.moves", { ...b, moved }));
      }
    }
    if (added("balanceLimit") && comesBitByBit(v)) balance.push(t.rich("balance.limit", { ...b, amount: amount(v.accrualCap) }));
    if (added("belowZero")) {
      balance.push(v.negativeBalanceCappedByQuota
        ? t.rich("balance.belowYear", { ...b, unit })
        : v.maxNegativeBalance
          ? t.rich("balance.below", { ...b, amount: amount(v.maxNegativeBalance) })
          : t.rich("balance.belowFree", b));
      if (!once) balance.push(t.rich("balance.belowEnd", { ...b, end: v.allowNegativeCarryover ? "MOVE" : "RESET" }));
    } else if (once) balance.push(t.rich("balance.notBelow", b));
  }

  const requests: ReactNode[] = [];
  const r = chip("requests");
  const part = v.reqMinRequestUnit;
  requests.push(
    t.rich("requests.part", {
      ...r,
      part,
      when: added("advance") && added("past") ? "BOTH" : added("advance") ? "AHEAD" : added("past") ? "BACK" : "ANY",
      ahead: num(v.reqDefaultNoticeDays),
      back: num(v.reqPastLimitDays),
    }),
  );
  if (added("shortest") && added("longest")) {
    requests.push(t.rich("requests.between", { ...r, least: num(v.reqMinDurationPerRequest), most: amount(v.reqMaxDurationPerRequest) }));
  } else if (added("shortest")) requests.push(t.rich("requests.atLeast", { ...r, amount: amount(v.reqMinDurationPerRequest) }));
  else if (added("longest")) requests.push(t.rich("requests.atMost", { ...r, amount: amount(v.reqMaxDurationPerRequest) }));
  if (added("gap")) requests.push(t.rich("requests.gap", { ...r, amount: num(v.reqMinGapBetweenRequests) }));
  if (v.reqCertificateRequirementType === TimeOffCertificateRequirementType.Always) requests.push(t.rich("requests.note", r));
  if (v.reqCertificateRequirementType === TimeOffCertificateRequirementType.FromDuration) {
    requests.push(t.rich("requests.noteFrom", { ...r, unit, amount: num(v.reqCertificateRequiredFromDuration) }));
  }

  requests.push(t.rich("requests.broken", { ...r, breaks: v.reqRuleBreaks }));

  const changes: ReactNode[] = [];
  const c = chip("changes");
  const own = ownChangesOf(v);
  if (own === "NO") changes.push(t.rich("changes.no", c));
  else if (own === "WAITING") changes.push(t.rich("changes.waiting", c));
  else changes.push(t.rich("changes.approved", { ...c, own, again: v.editRequiresReapproval ? "YES" : "NO" }));
  if (own !== "NO") changes.push(t.rich("changes.cancel", { ...c, how: v.editCancelNeedsApproval ? "ASKS" : "AT_ONCE" }));
  changes.push(t.rich("changes.managers", { ...c, can: v.editManagerCanEditTeam ? "YES" : "NO" }));

  const timeAtWork: ReactNode[] = [];
  const w = chip("timeAtWork");
  if (!v.eligEnabled) timeAtWork.push(t.rich("timeAtWork.now", w));
  else {
    timeAtWork.push(t.rich("timeAtWork.wait", {
      ...w,
      amount: num(v.eligDelayValue),
      unit: v.eligDelayUnit,
      from: v.eligReference === TimeOffEligibilityReference.ProbationEnd ? "PROBATION" : "START",
    }));
    if (comesBitByBit(v)) timeAtWork.push(t.rich("timeAtWork.addUp", { ...w, unit, yes: v.accrueDuringWaiting ? "YES" : "NO" }));
  }
  if (!v.unlimitedQuota && !once && !comesBitByBit(v)) timeAtWork.push(t.rich("timeAtWork.joining", { ...w, unit, grant: v.firstPeriodGrant }));
  if (added("longService") && !v.unlimitedQuota) {
    if (v.longServiceMode === "STEPS") {
      timeAtWork.push(t.rich("timeAtWork.longService", {
        ...w, more: amount(v.longServiceDays), years: num(v.longServiceEveryYears), most: num(v.longServiceMaxDays),
      }));
    } else {
      for (const tier of v.tenureRules) {
        timeAtWork.push(t.rich("timeAtWork.afterYears", { ...w, more: amount(tier.bonusDays), years: num(tier.yearsOfService) }));
      }
    }
  }

  const name: ReactNode[] = [
    t.rich("name.look", {
      ...chip("name"),
      color: tCommon(TAG_COLOR_LABELS[v.color]),
      seen: v.hiddenFromEmployees ? t("name.away") : v.name,
    }),
  ];
  return { name, days, balance, requests, changes, timeAtWork: v.forHolidays ? [] : timeAtWork };
}

/** Sentences one after another, a space between. */
export const Sentences = ({ of }: { of: ReactNode[] }) => (
  <p className="text-record leading-7 font-medium text-primary">
    {of.map((sentence, index) => <Fragment key={index}>{index > 0 ? " " : null}{sentence}</Fragment>)}
  </p>
);
