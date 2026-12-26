import { hrisApiAssignmentsClient, type AssignedUsersParams } from "@/api/modules/assignments/clients/hrisApiAssignmentsClient";
import type { AssignedUsersPage } from "@/models/assignedUser";
import type { AssignmentRulesDeleteImpact } from "@/models/assignment/AssignmentRulesDeleteImpact";
import type {
  AssignmentApplyDTO,
  AssignmentPreviewDTO,
  AssignmentRequest,
} from "@/api/modules/assignments/dto/AssignmentDTO";

export class HrisApiAssignmentsService {
  public async preview(
    basePath: string,
    id: string,
    body: AssignmentRequest,
  ): Promise<AssignmentPreviewDTO> {
    return hrisApiAssignmentsClient.preview(basePath, id, body);
  }

  public async apply(
    basePath: string,
    id: string,
    body: AssignmentRequest,
  ): Promise<AssignmentApplyDTO> {
    return hrisApiAssignmentsClient.apply(basePath, id, body);
  }

  public async listUsers(
    basePath: string,
    id: string,
    params: AssignedUsersParams,
  ): Promise<AssignedUsersPage> {
    return hrisApiAssignmentsClient.listUsers(basePath, id, params);
  }

  public async getDeleteImpact(basePath: string, id: string): Promise<AssignmentRulesDeleteImpact> {
    return hrisApiAssignmentsClient.getDeleteImpact(basePath, id);
  }

  public async unassignUser(basePath: string, id: string, userId: string): Promise<void> {
    return hrisApiAssignmentsClient.unassignUser(basePath, id, userId);
  }
}

export const hrisApiAssignmentsService = new HrisApiAssignmentsService();
