import { JobLevel, JobLevelGroup } from "@/models/job";
import { JobLevelGroupDTO } from "@/api/modules/jobLevelGroup/dto";
import { JobLevelDTO } from "@/api/modules/jobfamily/dto";

export class JobLevelGroupMapper {
  public mapJobLevelDtoToJobLevel(dto: JobLevelDTO): JobLevel {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
    };
  }

  public mapJobLevelGroupDtoToJobLevelGroup(dto: JobLevelGroupDTO): JobLevelGroup {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
      levels: (dto.levels ?? []).map((level) => this.mapJobLevelDtoToJobLevel(level)),
    };
  }
}

export const jobLevelGroupMapper = new JobLevelGroupMapper();
