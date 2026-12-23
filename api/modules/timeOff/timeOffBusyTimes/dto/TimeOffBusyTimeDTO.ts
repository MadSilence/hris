export enum TimeOffBusyTimeRecurrence {
  None = "NONE",
  Yearly = "YEARLY",
}

/** How many may be away at once on the days it holds. */
export enum TimeOffAwayLimit {
  Nobody = "NOBODY",
  People = "PEOPLE",
  /** Of each team, department or the company, rounded down and never less than one person. */
  Percent = "PERCENT",
}

export enum TimeOffBusyTimeScope {
  Company = "COMPANY",
  Department = "DEPARTMENT",
  Team = "TEAM",
}

export enum TimeOffBusyTimeBehavior {
  /** Leave cannot be taken on those days. */
  Block = "BLOCK",
  /** It can be asked for, and whoever approves is told. */
  Warn = "WARN",
}

export interface TimeOffBusyTimeNamed {
  id: string;
  name: string;
}

/** Days when fewer people may be away. Without dates it holds always. */
export interface TimeOffBusyTimeDTO {
  id: string;
  name: string;
  startDate: string | null;
  endDate: string | null;
  recurrence: TimeOffBusyTimeRecurrence;
  awayLimit: TimeOffAwayLimit;
  limitValue: number | null;
  scope: TimeOffBusyTimeScope;
  units: TimeOffBusyTimeNamed[];
  /** The categories it holds; never sick leave. */
  leaveTypes: TimeOffBusyTimeNamed[];
  behavior: TimeOffBusyTimeBehavior;
  note: string | null;
  version: number;
}
