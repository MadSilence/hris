import { hrisJobLevelsClient } from "@/api/modules/jobLevels/clients";
import type { JobLevelLadder, JobLevelLadderInput } from "@/models/job";

export class JobLevelsService {
  /** Identity-only projection for pickers: { id, name }. */
  public async listJobLevels(): Promise<{ id: string; name: string }[]> {
    const levels = await hrisJobLevelsClient.listJobLevels();
    return levels.map((l) => ({ id: l.id, name: l.name }));
  }

  public async getLadder(): Promise<JobLevelLadder> {
    return hrisJobLevelsClient.getLadder();
  }

  public async saveLadder(payload: JobLevelLadderInput): Promise<JobLevelLadder> {
    return hrisJobLevelsClient.saveLadder(payload);
  }
}

export const jobLevelsService = new JobLevelsService();
