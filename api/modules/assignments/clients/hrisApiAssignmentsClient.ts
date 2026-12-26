import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  AssignmentApplyDTO,
  AssignmentPreviewDTO,
  AssignmentRequest,
} from "@/api/modules/assignments/dto/AssignmentDTO";
import type { AssignedUsersPage } from "@/models/assignedUser";
import type { AssignmentRulesDeleteImpact } from "@/models/assignment/AssignmentRulesDeleteImpact";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";

export type AssignedUsersParams = {
  q?: string | null;
  cursor?: string | null;
  limit?: number;
  /** Roster of the whole branch instead of just this unit. */
  includeSubNodes?: boolean;
};

class HrisApiAssignmentsClient {
  private assignmentsBase(basePath: string, id: string): string {
    return `${basePath}/${id}/assignments`;
  }

  public async listUsers(
    basePath: string,
    id: string,
    params: AssignedUsersParams,
  ): Promise<AssignedUsersPage> {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (params.cursor) search.set("cursor", params.cursor);
    if (params.limit != null) search.set("limit", String(params.limit));
    if (params.includeSubNodes) search.set("includeSubNodes", "true");
    const query = search.toString();

    const response = await hrisApiClient.get<AssignedUsersPage>(
      `${basePath}/${id}/users${query ? `?${query}` : ""}`,
    );

    return {
      ...response,
      items: response.items.map((item) => ({
        ...item,
        avatarUrl: resolveBackendAssetUrl(item.avatarUrl),
      })),
    };
  }

  public async preview(
    basePath: string,
    id: string,
    body: AssignmentRequest,
  ): Promise<AssignmentPreviewDTO> {
    return hrisApiClient.post<AssignmentPreviewDTO>(
      `${this.assignmentsBase(basePath, id)}/preview`,
      body as unknown as Record<string, unknown>,
    );
  }

  public async apply(
    basePath: string,
    id: string,
    body: AssignmentRequest,
  ): Promise<AssignmentApplyDTO> {
    return hrisApiClient.post<AssignmentApplyDTO>(
      `${this.assignmentsBase(basePath, id)}/apply`,
      body as unknown as Record<string, unknown>,
    );
  }

  /** The domain's own delete-impact: what deleting the target takes from the engine. */
  public async getDeleteImpact(basePath: string, id: string): Promise<AssignmentRulesDeleteImpact> {
    return hrisApiClient.get<AssignmentRulesDeleteImpact>(`${basePath}/${id}/delete-impact`);
  }

  public async unassignUser(basePath: string, id: string, userId: string): Promise<void> {
    await hrisApiClient.delete<void>(`${this.assignmentsBase(basePath, id)}/users/${userId}`);
  }
}

export const hrisApiAssignmentsClient = new HrisApiAssignmentsClient();
