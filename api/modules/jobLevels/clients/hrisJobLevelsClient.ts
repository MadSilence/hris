import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { JobLevelDTO } from "@/api/modules/jobfamily/dto";
import type { JobLevelLadder, JobLevelLadderInput } from "@/models/job";

class HrisJobLevelsClient {
  private readonly BASE_PATH: string = "/job-levels";

  /** The ladder as a flat list — the reference catalogue reads this. */
  public async listJobLevels(): Promise<JobLevelDTO[]> {
    return hrisApiClient.get<JobLevelDTO[]>(this.BASE_PATH);
  }

  public async getLadder(): Promise<JobLevelLadder> {
    return hrisApiClient.get<JobLevelLadder>(`${this.BASE_PATH}/ladder`);
  }

  public async saveLadder(payload: JobLevelLadderInput): Promise<JobLevelLadder> {
    return hrisApiClient.put<JobLevelLadder>(`${this.BASE_PATH}/ladder`, payload);
  }
}

export const hrisJobLevelsClient = new HrisJobLevelsClient();
