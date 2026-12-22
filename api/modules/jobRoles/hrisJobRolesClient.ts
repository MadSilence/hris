import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { JobRole } from "@/models/job";

export type CreateJobRoleRequest = { familyId: string; name: string };

export type SaveJobRoleRequest = {
  id: string;
  name: string;
  familyId: string;
  /** The levels the role is open at from now on. */
  levelIds: string[];
  /** The positions the page was opened with, by id, and their versions. */
  versions: Record<string, number>;
};

/** A role is addressed by the id of any of its positions. */
class HrisJobRolesClient {
  private readonly BASE_PATH: string = "/job-roles";

  public async getRole(id: string): Promise<JobRole> {
    return hrisApiClient.get<JobRole>(`${this.BASE_PATH}/${id}`);
  }

  public async createRole(payload: CreateJobRoleRequest): Promise<JobRole> {
    return hrisApiClient.post<JobRole>(this.BASE_PATH, payload);
  }

  public async saveRole({ id, ...body }: SaveJobRoleRequest): Promise<JobRole> {
    return hrisApiClient.put<JobRole>(`${this.BASE_PATH}/${id}`, body);
  }

  public async openLevel(id: string, levelId: string): Promise<JobRole> {
    return hrisApiClient.post<JobRole>(`${this.BASE_PATH}/${id}/levels/${levelId}`);
  }

  public async archiveRole(id: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/archive`);
  }

  public async activateRole(id: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/unarchive`);
  }

  public async deleteRole(id: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/delete`);
  }
}

export const hrisJobRolesClient = new HrisJobRolesClient();
