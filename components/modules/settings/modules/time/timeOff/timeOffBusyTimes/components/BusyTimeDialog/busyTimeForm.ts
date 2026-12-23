import {
  TimeOffAwayLimit,
  TimeOffBusyTimeBehavior,
  TimeOffBusyTimeRecurrence,
  TimeOffBusyTimeScope,
  type SaveTimeOffBusyTimeRequest,
  type TimeOffBusyTimeDTO,
} from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import type { IsoRange } from "@/components/ui/DatePicker";

export type BusyTimeKind = "NOBODY" | "FEW";

export type BusyTimeValues = {
  name: string;
  kind: BusyTimeKind;
  limit: string;
  unit: TimeOffAwayLimit.People | TimeOffAwayLimit.Percent;
  scope: TimeOffBusyTimeScope;
  /** Each kind keeps its own picks, so a look at the other loses nothing. */
  teamIds: string[];
  departmentIds: string[];
  /** Only a few: always, or on the dates. */
  always: boolean;
  range: IsoRange | null;
  yearly: boolean;
  /** Null: every category there is. */
  leaveTypeIds: string[] | null;
  /** Null until somebody picks: a closed day stops, a limit warns. */
  behavior: TimeOffBusyTimeBehavior | null;
  note: string;
  version: number | null;
};

export type BusyTimeField = "name" | "limit" | "units" | "range" | "leaveTypes";

export const emptyBusyTime = (kind: BusyTimeKind): BusyTimeValues => ({
  name: "",
  kind,
  limit: "2",
  unit: TimeOffAwayLimit.People,
  scope: TimeOffBusyTimeScope.Company,
  teamIds: [],
  departmentIds: [],
  always: true,
  range: null,
  yearly: false,
  leaveTypeIds: null,
  behavior: null,
  note: "",
  version: null,
});

export const valuesOf = (one: TimeOffBusyTimeDTO): BusyTimeValues => {
  const units = one.units.map((unit) => unit.id);
  return {
    ...emptyBusyTime(one.awayLimit === TimeOffAwayLimit.Nobody ? "NOBODY" : "FEW"),
    name: one.name,
    limit: one.limitValue == null ? "2" : String(one.limitValue),
    unit: one.awayLimit === TimeOffAwayLimit.Percent ? TimeOffAwayLimit.Percent : TimeOffAwayLimit.People,
    scope: one.scope,
    teamIds: one.scope === TimeOffBusyTimeScope.Team ? units : [],
    departmentIds: one.scope === TimeOffBusyTimeScope.Department ? units : [],
    always: !one.startDate,
    range: one.startDate && one.endDate ? { start: one.startDate, end: one.endDate } : null,
    yearly: one.recurrence === TimeOffBusyTimeRecurrence.Yearly,
    leaveTypeIds: one.leaveTypes.map((type) => type.id),
    behavior: one.behavior,
    note: one.note ?? "",
    version: one.version,
  };
};

export const behaviorOf = (values: BusyTimeValues): TimeOffBusyTimeBehavior =>
  values.behavior ?? (values.kind === "NOBODY" ? TimeOffBusyTimeBehavior.Block : TimeOffBusyTimeBehavior.Warn);

const unitsOf = (values: BusyTimeValues): string[] =>
  values.scope === TimeOffBusyTimeScope.Team
    ? values.teamIds
    : values.scope === TimeOffBusyTimeScope.Department ? values.departmentIds : [];

const hasDates = (values: BusyTimeValues) => values.kind === "NOBODY" || !values.always;

/** The fields that still need something. `allTypes`: the categories a busy time can hold. */
export const missingIn = (values: BusyTimeValues, allTypes: string[]): Set<BusyTimeField> => {
  const missing = new Set<BusyTimeField>();
  if (!values.name.trim()) missing.add("name");
  const limit = Number(values.limit);
  const most = values.unit === TimeOffAwayLimit.Percent ? 100 : Number.MAX_SAFE_INTEGER;
  if (values.kind === "FEW" && !(Number.isInteger(limit) && limit >= 1 && limit <= most)) missing.add("limit");
  if (values.scope !== TimeOffBusyTimeScope.Company && unitsOf(values).length === 0) missing.add("units");
  if (hasDates(values) && !values.range) missing.add("range");
  if ((values.leaveTypeIds ?? allTypes).length === 0) missing.add("leaveTypes");
  return missing;
};

export const requestOf = (values: BusyTimeValues, allTypes: string[]): SaveTimeOffBusyTimeRequest => {
  const range = hasDates(values) ? values.range : null;
  return {
    name: values.name.trim(),
    startDate: range?.start ?? null,
    endDate: range?.end ?? null,
    recurrence: range && values.yearly ? TimeOffBusyTimeRecurrence.Yearly : TimeOffBusyTimeRecurrence.None,
    awayLimit: values.kind === "NOBODY" ? TimeOffAwayLimit.Nobody : values.unit,
    limitValue: values.kind === "NOBODY" ? null : Number(values.limit),
    scope: values.scope,
    unitIds: unitsOf(values),
    leaveTypeIds: values.leaveTypeIds ?? allTypes,
    behavior: behaviorOf(values),
    note: values.note.trim() || null,
    version: values.version,
  };
};
