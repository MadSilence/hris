/**
 * The Salary tab's contract. Amounts are numbers, dates `yyyy-MM-dd`,
 * every word a code the screen names.
 */
import type { PayPeriodDTO } from "./payPeriods";

export type SalaryBasis = "MONTH" | "HOUR";

/** The seven reasons, in the change window's order. A person's first salary has none ("Start"). */
export type SalaryReason =
  | "ANNUAL_REVIEW"
  | "PROMOTION"
  | "NEW_ROLE"
  | "MARKET_ADJUSTMENT"
  | "CHANGE_OF_HOURS"
  | "CORRECTION"
  | "OTHER";

/** How a change compares with the salary before it — never a percentage across currencies or bases. */
export type SalaryChangeKind = "START" | "RAISE" | "CUT" | "SAME" | "NEW_CURRENCY" | "NEW_BASIS";

export type ExtraFrequency = "MONTH" | "QUARTER" | "YEAR" | "ONCE";
export type ExtraPercentOf = "YEARLY" | "MONTHLY";
export type ExtraKind = "BONUS" | "ALLOWANCE";

export type Money = { amount: number; currency: string };

/** Who changed it, as they were named then — kept after they are gone, so the id may be null. */
export type SalaryPersonRef = { id: string | null; fullName: string };

/** One salary row. The person's own view never carries `reason`, `note` or `createdBy` (null there). */
export type SalaryRowDTO = {
  id: string;
  amount: number;
  currency: string;
  basis: SalaryBasis;
  effectiveFrom: string;
  reason: SalaryReason | null;
  note: string | null;
  createdBy: SalaryPersonRef | null;
  createdAt: string | null;
  version: number;
};

/** A change ahead: a row, plus its kind and percentage against the salary just before it. */
export type SalaryScheduledDTO = SalaryRowDTO & { kind: SalaryChangeKind; percent: number | null };

export type SalaryLastChangeDTO = { effectiveFrom: string; kind: SalaryChangeKind; percent: number | null };

export type SalaryHistoryPointDTO = {
  effectiveFrom: string;
  amount: number;
  currency: string;
  basis: SalaryBasis;
  kind: SalaryChangeKind;
  percent: number | null;
  scheduled: boolean;
};

export type SalaryExtraDTO = {
  id: string;
  name: string;
  detail: string | null;
  kind: ExtraKind;
  frequency: ExtraFrequency;
  amount: number | null;
  currency: string | null;
  percent: number | null;
  percentOf: ExtraPercentOf | null;
  from: string;
  until: string | null;
  /** Its yearly sum; a one-off's is 0 (the card shows its amount "once"); null for a percentage with no monthly salary. */
  yearly: Money | null;
  /** What a YEAR or percentage extra was last paid in a closed period ("last paid · November"). */
  lastPaid: { amount: number; currency: string; periodStart: string } | null;
  /** A closed pay period has it: taking it away ends it, and what was paid stays. */
  paid: boolean;
  version: number;
};

/**
 * `GET /users/{id}/salary`. `view` FULL with the right, OWN for oneself without it — then `lastChange` and
 * `defaultCurrency` are null, `scheduled`, `extras`, `extrasYearly` and `currentPeriod` empty, and `history` has no
 * scheduled point.
 */
export type SalaryOverviewDTO = {
  view: "FULL" | "OWN";
  canEdit: boolean;
  /** Change salary and Add extra; false for somebody who has left, whose record is only edited. */
  canAdd: boolean;
  current: SalaryRowDTO | null;
  monthly: Money | null;
  yearly: Money | null;
  /** Offered for an hourly person, or a salaried one with a work schedule of their own. */
  hourly: Money | null;
  lastChange: SalaryLastChangeDTO | null;
  /** Every change ahead, soonest first — one per date. */
  scheduled: SalaryScheduledDTO[];
  history: SalaryHistoryPointDTO[];
  extras: SalaryExtraDTO[];
  extrasYearly: Money[];
  /** The period holding today, one per currency; empty when the person has none (and in the OWN view). */
  currentPeriod: PayPeriodDTO[];
  hasPayPeriods: boolean;
  defaultCurrency: string | null;
};

/** One line of All changes. */
export type SalaryChangeItemDTO = {
  id: string;
  effectiveFrom: string;
  amount: number;
  currency: string;
  basis: SalaryBasis;
  kind: SalaryChangeKind;
  percent: number | null;
  reason: SalaryReason | null;
  note: string | null;
  scheduled: boolean;
  createdBy: SalaryPersonRef | null;
  createdAt: string | null;
};

/** `GET /users/{id}/salary/changes?year=`: newest first, so the scheduled changes first. */
export type SalaryChangesDTO = { years: number[]; now: SalaryRowDTO | null; items: SalaryChangeItemDTO[] };

/** Change salary, Add salary (no reason on the first), schedule a change. */
export type SalaryChangeWrite = {
  amount: number;
  currency: string;
  basis: SalaryBasis;
  effectiveFrom: string;
  reason: SalaryReason | null;
  note: string | null;
};

/** Edit a scheduled change: partial — what is left out stays; an empty note clears it. */
export type SalaryChangeUpdate = Partial<SalaryChangeWrite> & { version: number };

export type SalaryChangeResult = { change: SalaryRowDTO; scheduled: boolean };

/** Add or edit an extra: an amount with its currency, or a percentage. The edit sends the whole form. */
export type SalaryExtraWrite = {
  name: string;
  detail: string | null;
  frequency: ExtraFrequency;
  amount: number | null;
  currency: string | null;
  percent: number | null;
  percentOf: ExtraPercentOf | null;
  from: string;
  until: string | null;
  version?: number;
  /** The day a new amount of a repeating extra applies from; none changes the extra from its start. */
  amountFrom?: string | null;
};
