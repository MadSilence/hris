import type { TimeOffPolicyAssignmentDTO } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto";
import type { TimeOffPolicyAssignment } from "@/models/timeOff";

export class TimeOffPolicyAssignmentMapper {
  public mapTimeOffPolicyAssignmentDTO(
    dto: TimeOffPolicyAssignmentDTO
  ): TimeOffPolicyAssignment {
    return {
      // Spread the DTO: a field listed by hand is silently lost when the backend adds one.
      ...dto,
      person: dto.person ?? null,
    };
  }

  public mapTimeOffPolicyAssignmentDTOs(
    dtos: TimeOffPolicyAssignmentDTO[]
  ): TimeOffPolicyAssignment[] {
    return dtos.map((dto) => this.mapTimeOffPolicyAssignmentDTO(dto));
  }
}

export const timeOffPolicyAssignmentMapper =
  new TimeOffPolicyAssignmentMapper();