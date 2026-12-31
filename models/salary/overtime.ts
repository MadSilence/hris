/** How overtime is given back: as money, as time off, or not at all. */
export type OvertimePaidAs = "MONEY" | "TIME_OFF" | "NOT_PAID";
/** With money: a multiple of the hourly rate, a percentage of it, or a fixed amount an hour in the salary's currency. */
export type OvertimePayKind = "RATE" | "PERCENT" | "FIXED";

/** One set of overtime terms — the company's rule or a person's. `leaveTypeName` is read only. */
export type OvertimeTerms = {
  eligible: boolean;
  paidAs: OvertimePaidAs | null;
  payKind: OvertimePayKind | null;
  payValue: number | null;
  timeOffRatio: number | null;
  leaveTypeId: string | null;
  leaveTypeName?: string | null;
};

/** `GET /users/{id}/overtime`: what applies to the person, and whether it is the company's rule or theirs. */
export type PersonOvertime = {
  /** The company's pay cycle: `MONTHLY`. */
  paySchedule: string;
  /** The salary in force's currency, what a fixed amount is paid in; null without a salary. */
  currency: string | null;
  company: OvertimeTerms;
  own: OvertimeTerms | null;
  /** What applies today. */
  effective: OvertimeTerms;
  followsCompany: boolean;
  /** The first day a change may start — no closed pay period covers it; null while none is closed. */
  earliestFrom: string | null;
  /** The next change not in force yet; null without one. */
  planned: OvertimePlan | null;
  /** What a save sends back; null for a reader who may not change it. */
  version: string | null;
};

/** Terms that start on a later day: the person's own, or the company's rule while they follow it. */
export type OvertimePlan = { from: string; terms: OvertimeTerms; ofCompany: boolean };

/** `GET /company/overtime-rule`: the company's rule, the first day a change may start and the change ahead. */
export type CompanyOvertime = {
  terms: OvertimeTerms;
  earliestFrom: string | null;
  planned: OvertimePlan | null;
  /** What a save sends back; null for a reader who may not change it. */
  version: string | null;
};

/** The company's change; without a day it starts today. `version`: what was read when the change began. */
export type CompanyOvertimeChange = { terms: OvertimeTerms; from: string | null; version: string | null };

/** A write: the terms, and the day they start from. Whatever was planned for that day or later is replaced. */
export type OvertimeChange = { terms: OvertimeTerms; from: string; version: string | null };

/** The terms as the Payroll card's Edit holds them: numbers as typed. */
export type OvertimeDraft = {
  eligible: boolean;
  paidAs: OvertimePaidAs | null;
  payKind: OvertimePayKind | null;
  payValue: string;
  timeOffRatio: string;
  leaveTypeId: string | null;
};

const numberText = (value: number | null | undefined) => (value == null ? "" : String(value));

export const overtimeDraftOf = (terms: OvertimeTerms): OvertimeDraft => ({
  eligible: terms.eligible,
  paidAs: terms.paidAs,
  payKind: terms.payKind,
  payValue: numberText(terms.payValue),
  timeOffRatio: numberText(terms.timeOffRatio),
  leaveTypeId: terms.leaveTypeId,
});

const parsed = (text: string): number | null => {
  const trimmed = text.trim().replace(",", ".");
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
};

/**
 * The terms the draft means, as the server keeps them: a value of a choice not made is dropped, so switching to Time off
 * and back does not count as a change.
 */
export const overtimeTermsOf = (draft: OvertimeDraft): OvertimeTerms => {
  const none = { payKind: null, payValue: null, timeOffRatio: null, leaveTypeId: null };
  if (!draft.eligible) return { eligible: false, paidAs: "NOT_PAID", ...none };
  switch (draft.paidAs) {
    case "MONEY":
      return { ...none, eligible: true, paidAs: "MONEY", payKind: draft.payKind, payValue: parsed(draft.payValue) };
    case "TIME_OFF":
      return {
        ...none,
        eligible: true,
        paidAs: "TIME_OFF",
        timeOffRatio: parsed(draft.timeOffRatio),
        leaveTypeId: draft.leaveTypeId,
      };
    default:
      return { eligible: true, paidAs: draft.paidAs, ...none };
  }
};

const comparable = (terms: OvertimeTerms) => {
  const t = overtimeTermsOf(overtimeDraftOf(terms));
  return [t.eligible, t.paidAs, t.payKind, t.payValue, t.timeOffRatio, t.leaveTypeId].join("|");
};

/** Do these terms say the same? The leave type's name is the server's and is not part of it. */
export const sameOvertimeTerms = (a: OvertimeTerms, b: OvertimeTerms): boolean => comparable(a) === comparable(b);

/** The draft moved off what the person has now. */
export const overtimeChanged = (draft: OvertimeDraft | null, overtime: PersonOvertime | undefined): boolean =>
  Boolean(draft && overtime) && !sameOvertimeTerms(overtimeTermsOf(draft!), overtime!.effective);

/** The draft is an exception: it says something else than the company's rule. */
export const differsFromCompany = (draft: OvertimeDraft, overtime: PersonOvertime): boolean =>
  !sameOvertimeTerms(overtimeTermsOf(draft), overtime.company);

/** The field the draft cannot be saved with, by the name the server reports it under; null when it can be sent. */
export type OvertimeProblem = "payKind" | "payValue" | "timeOffRatio" | "leaveTypeId" | null;

export const overtimeProblem = (draft: OvertimeDraft): OvertimeProblem => {
  const terms = overtimeTermsOf(draft);
  if (!terms.eligible) return null;
  if (terms.paidAs === "MONEY") {
    if (!terms.payKind) return "payKind";
    if (terms.payValue == null || terms.payValue <= 0) return "payValue";
  }
  if (terms.paidAs === "TIME_OFF") {
    if (terms.timeOffRatio == null || terms.timeOffRatio <= 0) return "timeOffRatio";
    if (!terms.leaveTypeId) return "leaveTypeId";
  }
  return null;
};
