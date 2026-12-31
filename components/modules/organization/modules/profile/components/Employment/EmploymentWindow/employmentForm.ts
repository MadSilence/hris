import type { PickedUser } from "@/components/ui/UserPickerField/UserPickerField";
import type { User } from "@/models/user/User";
import type {
  EmploymentPayload,
  PickableEmploymentReason,
  PlannedEmployment,
  RehirePayload,
} from "@/models/user/Employment";
import { compareNames } from "@/lib/compareNames";

/** New employment, a planned one opened again, or Re-hire: one window, three doors. */
export type EmploymentWindowMode = "new" | "planned" | "rehire";

export type EarlierServiceChoice = "NONE" | "ALL" | "PART";

export type EmploymentFormValues = {
  startDate: string;
  reason: PickableEmploymentReason | null;
  jobId: string | null;
  departmentId: string | null;
  teamIds: string[];
  officeId: string | null;
  legalEntityId: string | null;
  manager: PickedUser | null;
  employmentType: string | null;
  probationEnd: string;
  contractEnd: string;
  /** Re-hire only: how much of the earlier service counts, and the years when it is a part. */
  earlierService: EarlierServiceChoice;
  earlierYears: number | null;
};

/** A job read for the window: a title at a level, the level following the job. */
export type JobOption = {
  id: string;
  name: string;
  familyName: string | null;
  archived: boolean;
};

const managerOf = (m: { id: string; name: string; avatarUrl?: string | null } | null | undefined): PickedUser | null =>
  m ? { id: m.id, firstName: m.name, avatarUrl: m.avatarUrl ?? null } : null;

/**
 * The window opens with what the person holds now — only what changes is touched. Dates are never carried over: a new
 * employment has its own start, probation and contract end. A planned one opens as it was saved.
 */
export const initialEmploymentValues = (user: User, planned?: PlannedEmployment | null): EmploymentFormValues =>
  planned
    ? {
      startDate: planned.startDate ?? "",
      reason: planned.reason ?? null,
      jobId: planned.job?.id ?? null,
      departmentId: planned.department?.id ?? null,
      teamIds: (planned.teams ?? []).map((team) => team.id),
      officeId: planned.office?.id ?? null,
      legalEntityId: planned.legalEntity?.id ?? null,
      manager: managerOf(planned.manager),
      employmentType: planned.employmentType ?? null,
      probationEnd: planned.probationEnd ?? "",
      contractEnd: planned.contractEnd ?? "",
      earlierService: "NONE",
      earlierYears: null,
    }
    : {
      startDate: "",
      reason: null,
      jobId: user.jobId ?? null,
      departmentId: user.department?.id ?? null,
      teamIds: (user.teams ?? []).map((team) => team.id),
      officeId: user.office?.id ?? null,
      legalEntityId: user.legalEntity?.id ?? null,
      manager: managerOf(user.manager),
      employmentType: user.employmentType ?? null,
      probationEnd: "",
      contractEnd: "",
      earlierService: "NONE",
      earlierYears: null,
    };

export const toEmploymentPayload = (values: EmploymentFormValues): EmploymentPayload => ({
  startDate: values.startDate,
  reason: values.reason,
  jobId: values.jobId,
  departmentId: values.departmentId,
  teamIds: values.teamIds,
  officeId: values.officeId,
  legalEntityId: values.legalEntityId,
  managerId: values.manager?.id ?? null,
  employmentType: values.employmentType,
  probationEnd: values.probationEnd || null,
  contractEnd: values.contractEnd || null,
});

/** The months that count, of the whole earlier service. Null while a part has no number yet. */
export const earlierMonthsOf = (values: EmploymentFormValues, allMonths: number): number | null => {
  if (values.earlierService === "NONE") return 0;
  if (values.earlierService === "ALL") return allMonths;
  return values.earlierYears && values.earlierYears > 0 ? Math.round(values.earlierYears * 12) : null;
};

/** A re-hire never asks why: its reason is always Re-hired. */
export const toRehirePayload = (values: EmploymentFormValues, earlierMonths: number): RehirePayload => {
  const { reason: _reason, ...rest } = toEmploymentPayload(values);
  return { ...rest, earlierServiceMonths: earlierMonths };
};

/** Every job once, by name; an archived one only if the person holds it. */
export const jobOptionsOf = (jobs: JobOption[], heldJobId: string | null) =>
  jobs
    .filter((job) => !job.archived || job.id === heldJobId)
    .sort((a, b) => compareNames(a.name, b.name))
    .map((job) => ({
      value: job.id,
      label: job.name,
      group: job.familyName ?? undefined,
    }));
