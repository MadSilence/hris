import { hrisApiTimeOffPolicyAssignmentsClient } from "@/api/modules/timeOff/timeOffPolicyAssignments/clients";
import type {
  CreateTimeOffPolicyAssignmentRequest,
  EndTimeOffPolicyAssignmentRequest,
  TimeOffAssignmentImpactDTO,
} from "@/api/modules/timeOff/timeOffPolicyAssignments/dto";
import { CreateResponse, UpdateResponse } from "@/api/models/misc";
import type { TimeOffPolicyAssignment } from "@/models/timeOff";
import type { PersonRefDTO } from "@/models/user/fields";

export class HrisTimeOffPolicyAssignmentsService {
  public async listByPolicyId(
    policyId: string
  ): Promise<TimeOffPolicyAssignment[]> {
    return hrisApiTimeOffPolicyAssignmentsClient.listByPolicyId(policyId);
  }

  public async create(
    policyId: string,
    body: CreateTimeOffPolicyAssignmentRequest
  ): Promise<CreateResponse> {
    return hrisApiTimeOffPolicyAssignmentsClient.create(policyId, body);
  }

  public async withoutProbationEnd(policyId: string): Promise<PersonRefDTO[]> {
    return hrisApiTimeOffPolicyAssignmentsClient.withoutProbationEnd(policyId);
  }

  public async impact(
    policyId: string,
    userIds: string[],
    effectiveFrom?: string | null
  ): Promise<TimeOffAssignmentImpactDTO> {
    return hrisApiTimeOffPolicyAssignmentsClient.impact(policyId, userIds, effectiveFrom);
  }

  public async end(
    assignmentId: string,
    body: EndTimeOffPolicyAssignmentRequest
  ): Promise<UpdateResponse> {
    return hrisApiTimeOffPolicyAssignmentsClient.end(assignmentId, body);
  }
}

export const hrisTimeOffPolicyAssignmentsService =
  new HrisTimeOffPolicyAssignmentsService();