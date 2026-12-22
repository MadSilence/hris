"use server";

import { jobFamilyService } from "@/api/modules/jobfamily/services/jobFamilyService";
import { jobLevelsService } from "@/api/modules/jobLevels/services";
import { jobRolesService, type CreateJobRoleRequest, type SaveJobRoleRequest } from "@/api/modules/jobRoles";
import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import type { JobLevelLadder, JobLevelLadderInput, JobRole } from "@/models/job";

export async function createJobFamilyAction(name: string): Promise<ActionResult<{ id: string }>> {
  try {
    const { id } = await jobFamilyService.createJobFamily({ name });
    return { status: ActionStatus.SUCCESS, data: { id } };
  } catch (error) {
    return toActionError(error, "createJobFamilyAction");
  }
}

export async function renameJobFamilyAction(input: {
  id: string;
  name: string;
  version?: number;
}): Promise<ActionResult<void>> {
  try {
    await jobFamilyService.updateJobFamily(input);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "renameJobFamilyAction");
  }
}

export async function archiveJobFamilyAction(id: string): Promise<ActionResult<void>> {
  try {
    await jobFamilyService.archiveJobFamily({ id });
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "archiveJobFamilyAction");
  }
}

export async function activateJobFamilyAction(input: {
  id: string;
  restoreJobIds: string[];
}): Promise<ActionResult<void>> {
  try {
    await jobFamilyService.activateJobFamily(input);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "activateJobFamilyAction");
  }
}

export async function deleteJobFamilyAction(id: string): Promise<ActionResult<void>> {
  try {
    await jobFamilyService.deleteJobFamily({ id });
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "deleteJobFamilyAction");
  }
}

export async function saveJobLevelsAction(input: JobLevelLadderInput): Promise<ActionResult<JobLevelLadder>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await jobLevelsService.saveLadder(input) };
  } catch (error) {
    return toActionError(error, "saveJobLevelsAction");
  }
}

export async function createJobRoleAction(input: CreateJobRoleRequest): Promise<ActionResult<JobRole>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await jobRolesService.createRole(input) };
  } catch (error) {
    return toActionError(error, "createJobRoleAction");
  }
}

export async function saveJobRoleAction(input: SaveJobRoleRequest): Promise<ActionResult<JobRole>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await jobRolesService.saveRole(input) };
  } catch (error) {
    return toActionError(error, "saveJobRoleAction");
  }
}

export async function openJobRoleLevelAction(input: { id: string; levelId: string }): Promise<ActionResult<JobRole>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await jobRolesService.openLevel(input.id, input.levelId) };
  } catch (error) {
    return toActionError(error, "openJobRoleLevelAction");
  }
}

export async function archiveJobRoleAction(id: string): Promise<ActionResult<void>> {
  try {
    await jobRolesService.archiveRole(id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "archiveJobRoleAction");
  }
}

export async function activateJobRoleAction(id: string): Promise<ActionResult<void>> {
  try {
    await jobRolesService.activateRole(id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "activateJobRoleAction");
  }
}

export async function deleteJobRoleAction(id: string): Promise<ActionResult<void>> {
  try {
    await jobRolesService.deleteRole(id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "deleteJobRoleAction");
  }
}
