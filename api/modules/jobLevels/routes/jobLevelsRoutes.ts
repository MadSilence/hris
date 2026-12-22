import { jobLevelsService, JobLevelsService } from "@/api/modules/jobLevels/services";

export class JobLevelsRoutes {
  public constructor(private readonly service: JobLevelsService) {}

  public async listJobLevels() {
    const levels = await this.service.listJobLevels();
    return Response.json(levels);
  }

  public async getLadder() {
    return Response.json(await this.service.getLadder());
  }
}

export const jobLevelsRoutes = new JobLevelsRoutes(jobLevelsService);
