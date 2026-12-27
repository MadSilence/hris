import { TimeOffBalanceTransactionType } from "./TimeOffBalanceTransactionType";

export interface EmployeeTimeOffBalanceTransactionDTO {
  id: string;
  balanceId: string;
  type: TimeOffBalanceTransactionType;
  amount: number;
  effectiveDate: string;
  reason: string | null;
  sourceRef: string | null;
  policyVersionId: string | null;
  createdAt: string;
  createdBy: string | null;
  /** "Adjusted by {full name}"; null for the system's own lines. */
  createdByName: string | null;
  /** On a line that gives a part of a period's days: what the whole period gives. */
  wholeAmount?: number | null;
  /** The day that part is counted from, when it is not the period's own start. */
  countedFrom?: string | null;
}
