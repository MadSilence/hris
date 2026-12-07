/**
 * When a period's accrual lands: `EndOfPeriod` counts completed periods (nothing until January ends);
 * `StartOfPeriod` credits the period as it opens.
 */
export enum TimeOffAccrualTiming {
  StartOfPeriod = "START_OF_PERIOD",
  EndOfPeriod = "END_OF_PERIOD",
}
