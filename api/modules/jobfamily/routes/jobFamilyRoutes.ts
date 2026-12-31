import { formatOf, streamBinary } from "@/api/utils/exportResponse";
import { jobFamilyService, JobFamilyService } from "@/api/modules/jobfamily/services/jobFamilyService";

export class JobFamilyRoutes {
  public constructor(private readonly service: JobFamilyService) {
  }

  public async getJobFamilies() {
    const jobFamilies = await this.service.getJobFamilies();
    return Response.json(jobFamilies);
  }

  public async getRestoreImpact(id: string) {
    const impact = await this.service.getRestoreImpact(id);
    return Response.json(impact);
  }

  /** Binary passthrough — the only transport that can stream the spreadsheet back. */
  public async exportJobCatalog(req: Request) {
    const backendResponse = await this.service.exportJobCatalog(formatOf(req));
    return streamBinary(backendResponse);
  }
}

export const jobFamilyRoutes = new JobFamilyRoutes(jobFamilyService);
