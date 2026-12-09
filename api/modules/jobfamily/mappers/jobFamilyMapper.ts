import { Job, JobFamily } from "@/models/job";
import { JobDTO, JobFamilyDTO } from "@/api/modules/jobfamily/dto";

export class JobFamilyMapper {
  public mapJobDTOToJob(dto: JobDTO): Job {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
    };
  }

  public mapJobFamilyDTOToJobFamily(dto: JobFamilyDTO): JobFamily {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
      jobs: (dto.jobs ?? []).map((job) => this.mapJobDTOToJob(job)),
    };
  }
}

export const jobFamilyMapper = new JobFamilyMapper();
