import type {
  TimeOffPolicyApprovalSettingsDTO,
  TimeOffPolicyApproverDTO,
} from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import type {
  TimeOffPolicyApprovalSettings,
  TimeOffPolicyApprover,
} from "@/models/timeOff";

export class TimeOffPolicyApprovalSettingsMapper {
  public mapTimeOffPolicyApproverDTO(
    dto: TimeOffPolicyApproverDTO
  ): TimeOffPolicyApprover {
    return {
      // Spread the DTO: a field listed by hand is silently lost when the backend adds one.
      ...dto,
    };
  }

  public mapTimeOffPolicyApprovalSettingsDTO(
    dto: TimeOffPolicyApprovalSettingsDTO
  ): TimeOffPolicyApprovalSettings {
    return {
      // Spread the DTO: a field listed by hand is silently lost when the backend adds one.
      ...dto,
      approvers: dto.approvers.map((approver) =>
        this.mapTimeOffPolicyApproverDTO(approver)
      ),
    };
  }
}

export const timeOffPolicyApprovalSettingsMapper =
  new TimeOffPolicyApprovalSettingsMapper();