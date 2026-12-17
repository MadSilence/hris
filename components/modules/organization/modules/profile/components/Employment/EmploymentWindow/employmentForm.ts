import type { PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import type { User } from "@/models/user/User";
import type {
  EmploymentPayload,
  PickableEmploymentReason,
  PlannedEmployment,
  RehirePayload,
} from "@/models/user/Employment";

/** New employment, a planned one opened again, or Re-hire: one window, three doors. */
export type EmploymentWindowMode = "new" | "planned" | "rehire";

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
};

/** A job read for the window: a title at a level, the level following the job. */
export type JobOption = {
  id: string;
  name: string;
  familyName: string | null;
  level: { id: string; name: string; sortOrder?: number } | null;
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

/** A re-hire never asks why: its reason is always Re-hired. */
export const toRehirePayload = (values: EmploymentFormValues): RehirePayload => {
  const { reason: _reason, ...rest } = toEmploymentPayload(values);
  return rest;
};

/** Every job once, by name and then level; an archived one only if the person holds it. */
export const jobOptionsOf = (jobs: JobOption[], heldJobId: string | null) =>
  jobs
    .filter((job) => !job.archived || job.id === heldJobId)
    .sort((a, b) => a.name.localeCompare(b.name) || (a.level?.sortOrder ?? -1) - (b.level?.sortOrder ?? -1))
    .map((job) => ({
      value: job.id,
      label: job.level ? `${job.name} · ${job.level.name}` : job.name,
      group: job.familyName ?? undefined,
    }));
