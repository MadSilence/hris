import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { JobDTO } from "@/api/modules/jobfamily/dto";

class HrisJobsClient {
  /** Flat list for pickers. Archived positions are excluded by the backend unless asked for. */
  public async listJobs(): Promise<JobDTO[]> {
    return hrisApiClient.get<JobDTO[]>("/jobs");
  }
}

export const hrisJobsClient = new HrisJobsClient();
