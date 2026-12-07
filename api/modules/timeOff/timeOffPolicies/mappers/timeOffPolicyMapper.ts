import type { TimeOffPolicyDTO } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffPolicy } from "@/models/timeOff";

export class TimeOffPolicyMapper {
  public mapTimeOffPolicyDTO(dto: TimeOffPolicyDTO): TimeOffPolicy {
    return {
      // Spread the DTO: a field listed by hand is silently lost when the backend adds one.
      ...dto,















    };
  }

  public mapTimeOffPolicyDTOs(dtos: TimeOffPolicyDTO[]): TimeOffPolicy[] {
    return dtos.map((dto) => this.mapTimeOffPolicyDTO(dto));
  }
}

export const timeOffPolicyMapper = new TimeOffPolicyMapper();