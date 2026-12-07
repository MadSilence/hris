export interface AdjustEmployeeTimeOffBalanceRequest {
  adjustmentAmount: number;
  reason: string;
  /** YYYY-MM-DD inside the balance's period, past or future; omitted = the company's today. */
  effectiveDate?: string;
}
