"use client";

import { errorCodes } from "@/lib/errors/codes";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { useShortDates } from "@/lib/date";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { calendarYearOf } from "@/components/modules/timeOff/lib/balances";
import { lengthOf } from "@/components/modules/timeOff/lib/leaveWords";
import type { TimeOffBrokenRuleDTO } from "@/api/modules/timeOff/timeOffRequests/dto";
import type { TimeOffDecisionContext } from "@/models/timeOff";
import type { LeaveApproval } from "@/components/modules/timeOff/lib/useApproveLeave";

/** The refusals the policy's own rules give: the ones the request window says in its balance box. */
const RULE_REFUSALS: ReadonlySet<string> = new Set<string>([
  errorCodes.timeOffRequest.INSUFFICIENT_BALANCE, errorCodes.timeOffRequest.MIN_DURATION_NOT_MET, errorCodes.timeOffRequest.MAX_DURATION_EXCEEDED, errorCodes.timeOffRequest.NOTICE_PERIOD_NOT_MET, errorCodes.timeOffRequest.PAST_REQUEST_NOT_ALLOWED, errorCodes.timeOffRequest.PAST_LIMIT_EXCEEDED, errorCodes.timeOffRequest.MIN_GAP_NOT_MET, errorCodes.timeOffRequest.NOT_YET_ELIGIBLE, errorCodes.timeOffRequest.INSUFFICIENT_BALANCE_ACROSS_PERIODS,
]);
export const isRuleRefusal = (error: unknown): boolean =>
  error instanceof Error && "code" in error && typeof error.code === "string" && RULE_REFUSALS.has(error.code);

/** The balance the request takes lower than it may go; over several periods, the period's. */
export const shortOf = (rules: TimeOffBrokenRuleDTO[], periodStart?: string): TimeOffBrokenRuleDTO | undefined =>
  rules.find((one) => one.rule === "BALANCE" && (!one.periodStart || !periodStart || one.periodStart === periodStart));

type Against = Pick<TimeOffDecisionContext, "shortBalance" | "brokenRules"> | null | undefined;

/** The request goes against the policy, so approving it is "Approve anyway". */
export const isAgainstPolicy = (context: Against): boolean =>
  Boolean(context && (context.shortBalance || context.brokenRules?.length));

/** What an approver who was shown the request agrees to. */
export const acceptedOf = (context: Against): Pick<LeaveApproval, "acceptShortBalance" | "acceptRuleBreaks"> => ({
  acceptShortBalance: context?.shortBalance === true,
  acceptRuleBreaks: isAgainstPolicy(context),
});

/** The broken rules in words: to the person asking, to whoever decides, and in half a line. */
export const useBrokenRuleWords = () => {
  const t = useTranslations("leave");
  const { format } = useDayAmount();
  const dates = useShortDates();

  return useMemo(() => {
    const unitOf = (rule: TimeOffBrokenRuleDTO) => (rule.unit === "HOURS" ? "hours" : "days");
    const length = (rule: TimeOffBrokenRuleDTO, value: number | null | undefined) =>
      lengthOf(t, value ?? 0, unitOf(rule), (value ?? 0) < 0 ? "−" : "");
    const limit = (rule: TimeOffBrokenRuleDTO) => format(rule.limit ?? 0);
    /** What every sentence about the balance is made of. */
    const balance = (rule: TimeOffBrokenRuleDTO, name: string | null | undefined) => {
      const year = rule.periodStart ? calendarYearOf({ periodStart: rule.periodStart, periodEnd: rule.periodEnd }) : null;
      return {
        who: name ? "they" : "you",
        name: name ?? "",
        left: length(rule, rule.available),
        needs: format(rule.actual ?? 0),
        below: rule.limit ? "some" : "zero",
        floor: length(rule, rule.limit),
        period: !rule.periodStart ? "none" : year ? "year" : "date",
        in: !rule.periodStart ? "" : year ?? dates.date(rule.periodStart),
      };
    };
    const waiting = (rule: TimeOffBrokenRuleDTO, name: string | null | undefined) =>
      t("againstPolicy.waiting", {
        who: name ? "they" : "you",
        name: name ?? "",
        date: rule.date ? dates.date(rule.date) : "",
        known: rule.limit ? "yes" : "no",
        unit: rule.unit ?? "DAYS",
        count: rule.limit ?? 0,
      });

    /** Before it is sent. `name` when it is somebody else's leave. */
    const asked = (rule: TimeOffBrokenRuleDTO, name?: string | null): string => {
      switch (rule.rule) {
        case "BALANCE":
          return t("againstPolicy.asked.balance", { ...balance(rule, name), floor: length(rule, Math.abs(rule.limit ?? 0)) });
        case "NOTICE":
          return t("againstPolicy.asked.notice", { count: rule.actual ?? 0, limit: limit(rule) });
        case "LONGEST":
          return t("againstPolicy.asked.longest", { length: length(rule, rule.actual), limit: limit(rule) });
        case "SHORTEST":
          return t("againstPolicy.asked.shortest", { length: length(rule, rule.actual), limit: limit(rule) });
        case "GAP":
          return t("againstPolicy.asked.gap", { count: rule.actual ?? 0, limit: limit(rule) });
        case "PAST_LIMIT":
          return t("againstPolicy.asked.past", { count: rule.actual ?? 0, limit: limit(rule) });
        case "PAST":
          return t("againstPolicy.asked.noPast", { count: rule.actual ?? 0 });
        case "WAITING_PERIOD":
          return waiting(rule, name);
      }
    };

    /** Before it is sent, as a row: what the rule is about, this request, the rule. */
    const row = (rule: TimeOffBrokenRuleDTO, name?: string | null): { what: string; now: string; rule: string } => {
      const said = (what: "notice" | "longest" | "shortest" | "gap" | "past", bound: "needs" | "upTo" | "atLeast" | "none") => ({
        what: t(`againstPolicy.row.${what}`),
        now: length(rule, rule.actual),
        rule: bound === "none" ? t("againstPolicy.row.none") : t(`againstPolicy.row.${bound}`, { limit: limit(rule) }),
      });
      switch (rule.rule) {
        case "NOTICE":
          return said("notice", "needs");
        case "LONGEST":
          return said("longest", "upTo");
        case "SHORTEST":
          return said("shortest", "atLeast");
        case "GAP":
          return said("gap", "needs");
        case "PAST_LIMIT":
          return said("past", "upTo");
        case "PAST":
          return said("past", "none");
        case "BALANCE": {
          const { period, in: within } = balance(rule, name);
          return {
            what: t("againstPolicy.row.balance", { period, in: within }),
            now: length(rule, (rule.actual ?? 0) - (rule.available ?? 0)),
            rule: rule.limit ? t("againstPolicy.row.upTo", { limit: format(Math.abs(rule.limit)) }) : t("againstPolicy.row.none"),
          };
        }
        case "WAITING_PERIOD":
          return {
            what: t("againstPolicy.row.waiting", { who: name ? "they" : "you", name: name ?? "" }),
            now: rule.date ? dates.date(rule.date) : "",
            rule: rule.limit ? t("againstPolicy.row.after", { unit: rule.unit ?? "DAYS", count: rule.limit }) : "",
          };
      }
    };

    /** On the filed request. No `name` on the reader's own; `answered` once it no longer waits. */
    const filed = (
      rule: TimeOffBrokenRuleDTO,
      { name, policy, answered = false }: { name?: string | null; policy: string; answered?: boolean },
    ): string => {
      switch (rule.rule) {
        case "BALANCE":
          return answered
            ? t("againstPolicy.filed.balanceThen", balance(rule, name))
            : t("againstPolicy.filed.balance", { ...balance(rule, name), policy });
        case "NOTICE":
          return t("againstPolicy.filed.notice", { count: rule.actual ?? 0, policy, limit: limit(rule) });
        case "LONGEST":
          return t("againstPolicy.filed.longest", { length: length(rule, rule.actual), policy, limit: limit(rule) });
        case "SHORTEST":
          return t("againstPolicy.filed.shortest", { length: length(rule, rule.actual), policy, limit: limit(rule) });
        case "GAP":
          return t("againstPolicy.filed.gap", { count: rule.actual ?? 0, policy, limit: limit(rule) });
        case "PAST_LIMIT":
          return t("againstPolicy.filed.past", { count: rule.actual ?? 0, policy, limit: limit(rule) });
        case "PAST":
          return t("againstPolicy.filed.noPast", { count: rule.actual ?? 0, policy });
        case "WAITING_PERIOD":
          return waiting(rule, name);
      }
    };

    /** The first of them after "Outside the policy ·", and how many more there are. */
    const brief = (rules: TimeOffBrokenRuleDTO[], name: string): string | null => {
      const [first] = rules;
      if (!first) return null;
      const words = first.rule === "BALANCE"
        ? t("againstPolicy.brief.balance", {
            length: length(first, (first.actual ?? 0) - ((first.available ?? 0) - (first.limit ?? 0))),
            below: first.limit ? "some" : "zero",
            name,
          })
        : first.rule === "NOTICE"
          ? t("againstPolicy.brief.notice", { count: first.actual ?? 0, limit: limit(first) })
          : asked(first, name);
      return rules.length > 1 ? t("againstPolicy.brief.more", { first: words, count: rules.length - 1 }) : words;
    };

    return { row, filed, brief };
  }, [t, format, dates]);
};
