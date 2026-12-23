import type {
  TimeOffAwayLimit,
  TimeOffBusyTimeBehavior,
  TimeOffBusyTimeRecurrence,
  TimeOffBusyTimeScope,
} from "./TimeOffBusyTimeDTO";

export interface SaveTimeOffBusyTimeRequest {
  name: string;
  startDate: string | null;
  endDate: string | null;
  recurrence: TimeOffBusyTimeRecurrence;
  awayLimit: TimeOffAwayLimit;
  limitValue: number | null;
  scope: TimeOffBusyTimeScope;
  unitIds: string[];
  leaveTypeIds: string[];
  behavior: TimeOffBusyTimeBehavior;
  note: string | null;
  /** The one the window was opened with; null when adding. */
  version: number | null;
}
