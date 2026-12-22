import { jobRolesService, type JobRolesService } from "./jobRolesService";

export class JobRolesRoutes {
  public constructor(private readonly service: JobRolesService) {}

  public async getRole(id: string) {
    return Response.json(await this.service.getRole(id));
  }
}

export const jobRolesRoutes = new JobRolesRoutes(jobRolesService);
