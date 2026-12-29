"use server";

import { jobFamilyService } from "@/api/modules/jobfamily/services/jobFamilyService";
import { jobLevelsService } from "@/api/modules/jobLevels/services";
import { jobRolesService, type CreateJobRoleRequest, type SaveJobRoleRequest } from "@/api/modules/jobRoles";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type { JobLevelLadder, JobLevelLadderInput, JobRole } from "@/models/job";

export async function createJobFamilyAction(name: string): Promise<ActionResult<{ id: string }>> {
  return runAction("createJobFamilyAction", () => jobFamilyService.createJobFamily({ name }));
}

export async function renameJobFamilyAction(input: { id: string; name: string; version?: number }): Promise<ActionResult<void>> {
  return runAction("renameJobFamilyAction", async () => {
    await jobFamilyService.updateJobFamily(input);
  });
}

export async function activateJobFamilyAction(input: { id: string; restoreJobIds: string[] }): Promise<ActionResult<void>> {
  return runAction("activateJobFamilyAction", async () => {
    await jobFamilyService.activateJobFamily(input);
  });
}

export async function saveJobLevelsAction(input: JobLevelLadderInput): Promise<ActionResult<JobLevelLadder>> {
  return runAction("saveJobLevelsAction", () => jobLevelsService.saveLadder(input));
}

export async function createJobRoleAction(input: CreateJobRoleRequest): Promise<ActionResult<JobRole>> {
  return runAction("createJobRoleAction", () => jobRolesService.createRole(input));
}

export async function saveJobRoleAction(input: SaveJobRoleRequest): Promise<ActionResult<JobRole>> {
  return runAction("saveJobRoleAction", () => jobRolesService.saveRole(input));
}

export async function openJobRoleLevelAction(input: { id: string; levelId: string }): Promise<ActionResult<JobRole>> {
  return runAction("openJobRoleLevelAction", () => jobRolesService.openLevel(input.id, input.levelId));
}

export async function activateJobRoleAction(id: string): Promise<ActionResult<void>> {
  return runAction("activateJobRoleAction", () => jobRolesService.activateRole(id));
}
