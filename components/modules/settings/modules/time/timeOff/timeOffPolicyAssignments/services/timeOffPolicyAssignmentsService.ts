import { internalApiClient } from "@/components/clients/apiClient";
import type { TimeOffPolicyAssignment } from "@/models/timeOff";
import type { PersonRefDTO } from "@/models/user/fields";
import type { TimeOffAssignmentImpactDTO } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto";

export class TimeOffPolicyAssignmentsService {
  public async listByPolicyId(
    policyId: string
  ): Promise<TimeOffPolicyAssignment[]> {
    return internalApiClient.get<TimeOffPolicyAssignment[]>(
      `/time-off/policies/${policyId}/assignments`,
    );
  }

  /** Who has the policy and no end of probation for a wait to count from. */
  public async withoutProbationEnd(policyId: string): Promise<PersonRefDTO[]> {
    return internalApiClient.get<PersonRefDTO[]>(`/time-off/policies/${policyId}/people-without-probation-end`);
  }

  /**
   * What assigning this policy to these people would produce. A POST because the question is about
   * a list; it changes nothing.
   */
  public async impact(
    policyId: string,
    userIds: string[],
    effectiveFrom?: string | null
  ): Promise<TimeOffAssignmentImpactDTO> {
    return internalApiClient.query<TimeOffAssignmentImpactDTO>(
      `/time-off/policies/${policyId}/assignments/impact`,
      { userIds, effectiveFrom: effectiveFrom || null },
    );
  }
}

export const timeOffPolicyAssignmentsService =
  new TimeOffPolicyAssignmentsService();
