import type { JobRole } from "@/models/job";
import { hrisJobRolesClient, type CreateJobRoleRequest, type SaveJobRoleRequest } from "./hrisJobRolesClient";

export class JobRolesService {
  public async getRole(id: string): Promise<JobRole> {
    return hrisJobRolesClient.getRole(id);
  }

  public async createRole(payload: CreateJobRoleRequest): Promise<JobRole> {
    return hrisJobRolesClient.createRole(payload);
  }

  public async saveRole(payload: SaveJobRoleRequest): Promise<JobRole> {
    return hrisJobRolesClient.saveRole(payload);
  }

  public async openLevel(id: string, levelId: string): Promise<JobRole> {
    return hrisJobRolesClient.openLevel(id, levelId);
  }

  public async activateRole(id: string): Promise<void> {
    return hrisJobRolesClient.activateRole(id);
  }
}

export const jobRolesService = new JobRolesService();
