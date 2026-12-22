import { hrisJobsClient } from "@/api/modules/jobs/clients";
import { positionName } from "@/models/job";

export class JobsService {
  /** For pickers; a role open at several levels is one row per level, so the name says which. */
  public async listJobs(): Promise<{ id: string; name: string; familyName: string | null; archived: boolean }[]> {
    const jobs = await hrisJobsClient.listJobs();
    return jobs.map((job) => ({
      id: job.id,
      name: positionName(job),
      familyName: job.familyName,
      archived: job.archived,
    }));
  }
}

export const jobsService = new JobsService();
