import type {
  HolidayDayLaw,
  HolidayDayTerm,
  SaveTimeOffPolicyRequest,
  TimeOffGrantChoice,
  TimeOffPolicySettingsDTO,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import {
  TimeOffPolicyCarryoverExpiryType,
  TimeOffPolicyCarryoverExpiryUnit,
  TimeOffPolicyCarryoverType,
  TimeOffPolicyCountingMode,
  TimeOffPolicyEntitlementMode,
  TimeOffPolicyPeriod,
  TimeOffPolicyRenewalType,
  TimeOffPolicyStatus,
  TimeOffPolicyUnit,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import {
  TimeOffCertificateRequirementType,
  TimeOffRequestUnit,
  TimeOffRuleBreaks,
} from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import {
  TimeOffEligibilityDelayUnit,
  TimeOffEligibilityReference,
} from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";
import { TimeOffAccrualFrequency, TimeOffAccrualTiming } from "@/api/modules/timeOff/timeOffPolicyAccrual/dto";
import { POLICY_COLORS, toPolicyColor, type TagColor } from "@/lib/theme/tags";

export type WizardTenureRule = {
  yearsOfService: string;
  bonusDays: string;
};

/** An optional setting: a chip until it is added, a row of its own after. */
export type PolicyRuleId =
  | "balanceLimit" | "belowZero"
  | "advance" | "past" | "shortest" | "longest" | "gap" | "note"
  | "longService" | "headsUp" | "paidFirst";

export type PolicyWizardValues = {
  /** The optional settings added to the policy; one left out is saved as not set. */
  rules: PolicyRuleId[];
  /** Long service gives its days in even steps, or at the years listed. */
  longServiceMode: "STEPS" | "YEARS";

  // Basics
  name: string;
  description: string;
  /** A tag colour, but not gray. */
  color: TagColor;
  unit: TimeOffPolicyUnit;
  paid: boolean;
  hiddenFromEmployees: boolean;

  // Entitlement & renewal
  unlimitedQuota: boolean;
  yearlyQuota: string;
  entitlementGrantingMode: TimeOffPolicyEntitlementMode;
  renewalType: TimeOffPolicyRenewalType;
  renewalFixedDay: string;
  renewalFixedMonth: string;
  /** What somebody who joins part-way through a period gets for it. */
  firstPeriodGrant: TimeOffGrantChoice;
  period: TimeOffPolicyPeriod;
  paidFirstDays: string;
  headsUpAfterDays: string;
  longServiceEveryYears: string;
  longServiceDays: string;
  longServiceMaxDays: string;
  /** The policy that holds the days given for holidays; its days come from the calendars. */
  forHolidays: boolean;
  /** How long such a day can be used. */
  takeLaterTerm: HolidayDayTerm;
  takeLaterMonths: string;
  /** Not a setting: what the law asks for at least. */
  takeLaterLaw: HolidayDayLaw | null;
  /** The granting mode is settled: people already hold balances granted by it. */
  grantingModeLocked: boolean;

  // Carryover & balance
  carryoverType: TimeOffPolicyCarryoverType;
  carryoverLimit: string;
  carryoverExpiryType: TimeOffPolicyCarryoverExpiryType;
  carryoverExpiryValue: string;
  carryoverExpiryUnit: TimeOffPolicyCarryoverExpiryUnit;
  allowNegativeCarryover: boolean;
  negativeCarryoverLimit: string;
  allowNegativeBalance: boolean;
  maxNegativeBalance: string;
  negativeBalanceCappedByQuota: boolean;

  // Counting
  countingMode: TimeOffPolicyCountingMode;

  // Requests (request-rules)
  reqMinRequestUnit: TimeOffRequestUnit;
  reqMinDurationPerRequest: string;
  reqMaxDurationPerRequest: string;
  reqMinGapBetweenRequests: string;
  reqAllowPastRequests: boolean;
  reqPastLimitDays: string;
  reqNoticeRequiredEnabled: boolean;
  reqDefaultNoticeDays: string;
  reqCertificateRequirementType: TimeOffCertificateRequirementType;
  reqCertificateRequiredFromDuration: string;
  /** What happens to a request that breaks a rule, the balance and the waiting period included. */
  reqRuleBreaks: TimeOffRuleBreaks;

  // Eligibility (eligibility)
  eligEnabled: boolean;
  eligDelayValue: string;
  eligDelayUnit: TimeOffEligibilityDelayUnit;
  eligReference: TimeOffEligibilityReference;

  // Accrual (accrual) — applies only when entitlementGrantingMode === ACCRUED
  accrualFrequency: TimeOffAccrualFrequency;
  accrualAmount: string;
  accrualCap: string;
  /** When a period's days land: as it opens, or once it has been lived through. */
  accrualTiming: TimeOffAccrualTiming;
  /** Whether days accumulate during a waiting period the person cannot yet take leave in. */
  accrueDuringWaiting: boolean;

  // Tenure rewards (tenure-rules)
  tenureRules: WizardTenureRule[];

  // Editing (edit-rules)
  editEmployeeCanEditOwn: boolean;
  editAllowEditApproved: boolean;
  editAllowEditDuringActiveLeave: boolean;
  editRequiresReapproval: boolean;
  editManagerCanEditTeam: boolean;
  /** Taking back approved leave waits for a yes. */
  editCancelNeedsApproval: boolean;

  /**
   * The version the wizard was filled from (edit only), sent back so a colleague's save in between is
   * refused (E00409). Carried in the values, not read at save time, so a refetch cannot replace it.
   */
  version?: number;
};

type FieldKey = Exclude<keyof PolicyWizardValues, "rules" | "version">;

/** The steps that hold settings, in the order they are walked. */
export const SETTINGS_STEPS = ["name", "days", "balance", "requests", "changes", "timeAtWork"] as const;
export type SettingsStep = (typeof SETTINGS_STEPS)[number];

type Section = "policy" | "requestRules" | "editRules" | "eligibility" | "accrual";
type Sections = { [S in Section]-?: NonNullable<SaveTimeOffPolicyRequest[S]> };
/** Where a save keeps a setting, "requestRules.minRequestUnit". */
type Path = { [S in Section]: `${S}.${keyof Sections[S] & string}` }[Section];
type At<P extends Path> = P extends `${infer S extends Section}.${infer F}` ? F extends keyof Sections[S] ? Sections[S][F] : never : never;
type PathTaking<T> = { [P in Path]: [T] extends [At<P>] ? P : never }[Path];

type Kept<P extends Path> = P extends Path ? {
  kept: P;
  /** While this is false, null is sent and what was typed is not. */
  sentWhile?: (v: PolicyWizardValues) => boolean;
  /** What is sent in place of the value; undefined leaves the setting out of the save. */
  send?: (v: PolicyWizardValues) => At<P> | undefined;
} : never;

type Field<K extends FieldKey> = {
  /** What a new policy starts with. */
  start: PolicyWizardValues[K];
  /** The step it is set in; null for what no step changes. */
  step: SettingsStep | null;
  /** What the window shows of a stored policy, when it is not the stored value or, for an empty one, the start. */
  read?: (stored: TimeOffPolicySettingsDTO) => PolicyWizardValues[K];
} & (
  /** `number` is typed as text and sent as a number, `text` is the company's own words, `choice` has words for each value. */
  | ({ as: "choice" | "text" } & Kept<PathTaking<PolicyWizardValues[K]>>)
  /** An `amount` of leave is in the policy's own unit. */
  | ({ as: "number"; amount?: true } & Kept<PathTaking<number>>)
  | { as?: undefined; kept?: undefined }
);

export const toNumber = (s: string): number | null => {
  const t = s.trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};

const numToStr = (n: number | null | undefined): string => (n === null || n === undefined ? "" : String(n));

const onFixedDate = (v: PolicyWizardValues) => v.renewalType === TimeOffPolicyRenewalType.YearlyFixedDate;
const carriedDaysExpire = (v: PolicyWizardValues) =>
  v.carryoverType !== TimeOffPolicyCarryoverType.None && v.carryoverExpiryType === TimeOffPolicyCarryoverExpiryType.AfterPeriod;
/** Long service is sent in one way only: the server refuses the steps and the listed years at once. */
const longServiceInSteps = (v: PolicyWizardValues) =>
  v.rules.includes("longService") && v.longServiceMode === "STEPS" && !v.unlimitedQuota;

/**
 * Every setting of a policy: what it starts with, the step that holds it, and how it is kept. A new one is its line in
 * `PolicyWizardValues`, its line here, its control and its words. A save sends the settings in this order.
 */
export const POLICY_FIELDS = {
  name: { start: "", step: "name", as: "text", kept: "policy.name", send: (v) => v.name.trim() },
  description: { start: "", step: "name", as: "text", kept: "policy.description", send: (v) => v.description.trim() || null },
  color: { start: POLICY_COLORS[0], step: "name", as: "text", kept: "policy.color", read: (s) => toPolicyColor(s.policy.color) },
  unit: { start: TimeOffPolicyUnit.Days, step: "days", as: "choice", kept: "policy.unit" },
  paid: { start: true, step: "days", as: "choice", kept: "policy.paid" },
  hiddenFromEmployees: { start: false, step: "name", as: "choice", kept: "policy.hiddenFromEmployees" },
  countingMode: { start: TimeOffPolicyCountingMode.WorkingDays, step: "days", as: "choice", kept: "policy.countingMode" },
  entitlementGrantingMode: {
    start: TimeOffPolicyEntitlementMode.Upfront, step: "days", as: "choice", kept: "policy.entitlementGrantingMode",
  },
  yearlyQuota: {
    start: "", step: "days", as: "number", amount: true, kept: "policy.yearlyQuota",
    sentWhile: (v) => !v.unlimitedQuota,
    read: (s) => (s.policy.unlimitedQuota ? "" : numToStr(s.policy.yearlyQuota)),
  },
  unlimitedQuota: { start: false, step: "days", as: "choice", kept: "policy.unlimitedQuota" },
  renewalType: { start: TimeOffPolicyRenewalType.YearlyFixedDate, step: "days", as: "choice", kept: "policy.renewalType" },
  renewalFixedDay: {
    start: "1", step: "days", as: "number", kept: "policy.renewalFixedDay",
    sentWhile: onFixedDate,
    read: (s) => numToStr(s.policy.renewalFixedDay ?? 1),
  },
  renewalFixedMonth: {
    start: "1", step: "days", as: "number", kept: "policy.renewalFixedMonth",
    sentWhile: onFixedDate,
    read: (s) => numToStr(s.policy.renewalFixedMonth ?? 1),
  },
  carryoverType: { start: TimeOffPolicyCarryoverType.None, step: "balance", as: "choice", kept: "policy.carryoverType" },
  carryoverLimit: {
    start: "", step: "balance", as: "number", amount: true, kept: "policy.carryoverLimit",
    sentWhile: (v) => v.carryoverType === TimeOffPolicyCarryoverType.Limited,
  },
  carryoverExpiryType: {
    start: TimeOffPolicyCarryoverExpiryType.Never, step: "balance", as: "choice", kept: "policy.carryoverExpiryType",
    send: (v) => (carriedDaysExpire(v) ? TimeOffPolicyCarryoverExpiryType.AfterPeriod : TimeOffPolicyCarryoverExpiryType.Never),
  },
  carryoverExpiryValue: { start: "", step: "balance", as: "number", kept: "policy.carryoverExpiryValue", sentWhile: carriedDaysExpire },
  carryoverExpiryUnit: {
    start: TimeOffPolicyCarryoverExpiryUnit.Months, step: "balance", as: "choice", kept: "policy.carryoverExpiryUnit",
    sentWhile: carriedDaysExpire,
  },
  allowNegativeCarryover: { start: false, step: "balance", as: "choice", kept: "policy.allowNegativeCarryover" },
  negativeCarryoverLimit: {
    start: "", step: "balance", as: "number", amount: true, kept: "policy.negativeCarryoverLimit",
    sentWhile: (v) => v.allowNegativeCarryover,
  },
  allowNegativeBalance: { start: false, step: "balance", as: "choice", kept: "policy.allowNegativeBalance" },
  maxNegativeBalance: {
    start: "", step: "balance", as: "number", amount: true, kept: "policy.maxNegativeBalance",
    sentWhile: (v) => v.allowNegativeBalance,
  },
  negativeBalanceCappedByQuota: { start: false, step: "balance", as: "choice", kept: "policy.negativeBalanceCappedByQuota" },
  firstPeriodGrant: { start: "WHOLE_PERIOD", step: "timeAtWork", as: "choice", kept: "policy.firstPeriodGrant" },
  period: { start: TimeOffPolicyPeriod.Year, step: "days", as: "choice", kept: "policy.period" },
  paidFirstDays: { start: "", step: "days", as: "number", kept: "policy.paidFirstDays", sentWhile: (v) => v.paid },
  headsUpAfterDays: { start: "", step: "days", as: "number", kept: "policy.headsUpAfterDays", sentWhile: (v) => v.unlimitedQuota },
  longServiceEveryYears: {
    start: "", step: "timeAtWork", as: "number", kept: "policy.longServiceEveryYears", sentWhile: longServiceInSteps,
  },
  longServiceDays: {
    start: "", step: "timeAtWork", as: "number", amount: true, kept: "policy.longServiceDays", sentWhile: longServiceInSteps,
  },
  longServiceMaxDays: {
    start: "", step: "timeAtWork", as: "number", amount: true, kept: "policy.longServiceMaxDays", sentWhile: longServiceInSteps,
  },
  takeLaterTerm: {
    start: "NO_LIMIT", step: "balance", as: "choice", kept: "policy.takeLaterTerm",
    send: (v) => (v.forHolidays ? v.takeLaterTerm : undefined),
    // A law that names no time any more limits nothing.
    read: ({ policy }) => (policy.takeLaterTerm === "LAW" && !policy.takeLaterLaw ? "NO_LIMIT" : policy.takeLaterTerm ?? "NO_LIMIT"),
  },
  takeLaterMonths: {
    start: "", step: "balance", as: "number", kept: "policy.takeLaterMonths",
    send: (v) => (!v.forHolidays ? undefined : v.takeLaterTerm === "OWN" ? toNumber(v.takeLaterMonths) : null),
  },

  reqMinRequestUnit: { start: TimeOffRequestUnit.HalfDay, step: "requests", as: "choice", kept: "requestRules.minRequestUnit" },
  reqMinDurationPerRequest: { start: "", step: "requests", as: "number", amount: true, kept: "requestRules.minDurationPerRequest" },
  reqMaxDurationPerRequest: { start: "", step: "requests", as: "number", amount: true, kept: "requestRules.maxDurationPerRequest" },
  reqMinGapBetweenRequests: { start: "", step: "requests", as: "number", kept: "requestRules.minGapBetweenRequests" },
  reqAllowPastRequests: { start: false, step: "requests", as: "choice", kept: "requestRules.allowPastRequests" },
  reqPastLimitDays: {
    start: "", step: "requests", as: "number", kept: "requestRules.pastLimitDays", sentWhile: (v) => v.reqAllowPastRequests,
  },
  reqNoticeRequiredEnabled: { start: true, step: "requests", as: "choice", kept: "requestRules.noticeRequiredEnabled" },
  reqDefaultNoticeDays: {
    start: "14", step: "requests", as: "number", kept: "requestRules.defaultNoticeDays", sentWhile: (v) => v.reqNoticeRequiredEnabled,
  },
  reqCertificateRequirementType: {
    start: TimeOffCertificateRequirementType.None, step: "requests", as: "choice", kept: "requestRules.certificateRequirementType",
  },
  reqCertificateRequiredFromDuration: {
    start: "", step: "requests", as: "number", amount: true, kept: "requestRules.certificateRequiredFromDuration",
    sentWhile: (v) => v.reqCertificateRequirementType === TimeOffCertificateRequirementType.FromDuration,
  },
  reqRuleBreaks: { start: TimeOffRuleBreaks.AskAnyway, step: "requests", as: "choice", kept: "requestRules.ruleBreaks" },

  editEmployeeCanEditOwn: { start: true, step: "changes", as: "choice", kept: "editRules.employeeCanEditOwnRequests" },
  editAllowEditApproved: { start: false, step: "changes", as: "choice", kept: "editRules.allowEditApprovedRequests" },
  editAllowEditDuringActiveLeave: { start: false, step: "changes", as: "choice", kept: "editRules.allowEditDuringActiveLeave" },
  editRequiresReapproval: { start: true, step: "changes", as: "choice", kept: "editRules.editRequiresReapproval" },
  editCancelNeedsApproval: { start: true, step: "changes", as: "choice", kept: "editRules.cancelRequiresApproval" },
  editManagerCanEditTeam: { start: true, step: "changes", as: "choice", kept: "editRules.managerCanEditTeamRequests" },

  eligEnabled: { start: false, step: "timeAtWork", as: "choice", kept: "eligibility.eligibilityDelayEnabled" },
  eligDelayValue: {
    start: "", step: "timeAtWork", as: "number", kept: "eligibility.eligibilityDelayValue", sentWhile: (v) => v.eligEnabled,
  },
  eligDelayUnit: { start: TimeOffEligibilityDelayUnit.Months, step: "timeAtWork", as: "choice", kept: "eligibility.eligibilityDelayUnit" },
  eligReference: { start: TimeOffEligibilityReference.HireDate, step: "timeAtWork", as: "choice", kept: "eligibility.eligibilityReference" },

  accrualFrequency: { start: TimeOffAccrualFrequency.Monthly, step: "days", as: "choice", kept: "accrual.accrualFrequency" },
  accrualAmount: { start: "", step: null, as: "number", amount: true, kept: "accrual.accrualAmount" },
  accrualCap: { start: "", step: "balance", as: "number", amount: true, kept: "accrual.accrualCap" },
  accrualTiming: { start: TimeOffAccrualTiming.StartOfPeriod, step: "days", as: "choice", kept: "accrual.accrualTiming" },
  accrueDuringWaiting: { start: true, step: "timeAtWork", as: "choice", kept: "accrual.accrueDuringWaitingPeriod" },

  longServiceMode: {
    start: "STEPS", step: "timeAtWork",
    read: (s) => (s.tenureRules.tenureRules.length > 0 ? "YEARS" : "STEPS"),
  },
  tenureRules: {
    start: [], step: "timeAtWork",
    read: (s) => s.tenureRules.tenureRules.map((one) => ({
      yearsOfService: numToStr(one.yearsOfService), bonusDays: numToStr(one.bonusDays),
    })),
  },
  forHolidays: { start: false, step: null, read: (s) => s.policy.forHolidays ?? false },
  takeLaterLaw: { start: null, step: null, read: (s) => s.policy.takeLaterLaw ?? null },
  grantingModeLocked: {
    start: false, step: null,
    read: (s) => s.policy.status !== TimeOffPolicyStatus.Draft || s.policy.restored === true,
  },
} satisfies { [K in FieldKey]: Field<K> };

type Fields = typeof POLICY_FIELDS;
type KeptAs = Extract<Fields[FieldKey], { kept: Path }>;
/** The settings of one part a save would carry: one the part needs and no field keeps is missing here, and fails the compile. */
type Built<S extends Section> = {
  [F in keyof Sections[S] as `${S}.${F & string}` extends KeptAs["kept"] ? F : never]: Sections[S][F];
};
type NameOf<P> = P extends `${Section}.${infer F}` ? F : never;

export type AmountKey = { [K in FieldKey]: Fields[K] extends { amount: true } ? K : never }[FieldKey];
/** The settings by the name a save, and so the journal, gives them. */
export type CountedSetting = NameOf<Extract<KeptAs, { as: "number" }>["kept"]>;
export type ChosenSetting = NameOf<Extract<KeptAs, { as: "choice" }>["kept"]>;

const FIELDS = Object.entries(POLICY_FIELDS) as [FieldKey, {
  start: unknown;
  step: SettingsStep | null;
  as?: "choice" | "text" | "number";
  amount?: true;
  kept?: Path;
  sentWhile?: (v: PolicyWizardValues) => boolean;
  send?: (v: PolicyWizardValues) => unknown;
  read?: (stored: TimeOffPolicySettingsDTO) => unknown;
}][];
const placeOf = (path: Path) => path.split(".") as [Section, string];
const namesOf = (as: "number" | "choice") =>
  FIELDS.flatMap(([, field]) => (field.kept && field.as === as ? [placeOf(field.kept)[1]] : []));

export const AMOUNT_FIELDS = FIELDS.filter(([, field]) => field.amount).map(([key]) => key as AmountKey);
export const COUNTED_SETTINGS = namesOf("number") as CountedSetting[];
export const CHOSEN_SETTINGS = namesOf("choice") as ChosenSetting[];

export const fieldsOfStep = (step: SettingsStep): FieldKey[] =>
  FIELDS.filter(([, field]) => field.step === step).map(([key]) => key);

/** What every setting starts with. */
export const startingValues = (): Omit<PolicyWizardValues, "rules" | "version"> =>
  Object.fromEntries(FIELDS.map(([key, { start }]) => [key, start])) as Omit<PolicyWizardValues, "rules" | "version">;

/** Every setting of a stored policy. */
export const storedValues = (stored: TimeOffPolicySettingsDTO): Omit<PolicyWizardValues, "rules" | "version"> =>
  Object.fromEntries(FIELDS.map(([key, { start, as, kept, read }]) => {
    if (read) return [key, read(stored)];
    if (!kept) return [key, start];
    const [section, name] = placeOf(kept);
    const value = (stored[section] as unknown as Record<string, unknown>)[name];
    return [key, as === "number" ? numToStr(value as number | null | undefined) : value ?? start];
  })) as Omit<PolicyWizardValues, "rules" | "version">;

/** One part of a save. */
export const sectionOf = <S extends Section>(v: PolicyWizardValues, section: S): Built<S> => {
  const out: Record<string, unknown> = {};
  for (const [key, { as, kept, sentWhile, send }] of FIELDS) {
    if (!kept) continue;
    const [place, name] = placeOf(kept);
    if (place !== section) continue;
    const value = send ? send(v) : sentWhile && !sentWhile(v) ? null : as === "number" ? toNumber(v[key] as string) : v[key];
    if (value !== undefined) out[name] = value;
  }
  return out as Built<S>;
};
