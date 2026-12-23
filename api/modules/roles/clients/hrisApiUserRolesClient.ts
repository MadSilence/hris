import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { RoleDTO } from "@/api/modules/roles/dto/RoleDTO";
import type { RoleStart } from "@/models/role/RoleStart";
import { UsersSearchResponseDTO } from "@/models/user/fields";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";

export class HrisApiUserRolesClient {
  private readonly USERS_BASE: string = "/users";

  public async getUserRoles(userId: string): Promise<RoleDTO[]> {
    return hrisApiClient.get<RoleDTO[]>(`${this.USERS_BASE}/${userId}/roles`);
  }

  public async assignRole(userId: string, roleId: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.USERS_BASE}/${userId}/roles/assign`, { roleId });
  }

  /** Gives and takes together: a refusal of any role leaves the person's roles as they were. */
  public async changeRoles(userId: string, give: string[], take: string[]): Promise<void> {
    await hrisApiClient.post<void>(`${this.USERS_BASE}/${userId}/roles/change`, { give, take });
  }

  public async removeRole(userId: string, roleId: string): Promise<void> {
    await hrisApiClient.delete<void>(`${this.USERS_BASE}/${userId}/roles/${roleId}`);
  }

  /** Who gets the role on a later day, the nearest first. */
  public async getRoleStarts(roleId: string): Promise<RoleStart[]> {
    const starts = await hrisApiClient.get<RoleStart[]>(`/roles/${roleId}/starts`);
    return starts.map((start) => ({ ...start, avatarUrl: resolveBackendAssetUrl(start.avatarUrl) ?? null }));
  }

  public async moveRoleStart(roleId: string, userId: string, from: string): Promise<void> {
    await hrisApiClient.put<void>(`/roles/${roleId}/starts/${userId}`, { from });
  }

  public async cancelRoleStart(roleId: string, userId: string): Promise<void> {
    await hrisApiClient.delete<void>(`/roles/${roleId}/starts/${userId}`);
  }

  public async getRoleUsers(
    roleId: string,
    params: { q?: string | null; cursor?: string | null; limit?: number },
  ): Promise<UsersSearchResponseDTO> {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (params.cursor) search.set("cursor", params.cursor);
    if (params.limit != null) search.set("limit", String(params.limit));

    const query = search.toString();
    const response = await hrisApiClient.get<UsersSearchResponseDTO>(
      `/roles/${roleId}/users${query ? `?${query}` : ""}`,
    );

    return {
      ...response,
      items: response.items.map((item) => ({
        ...item,
        avatarUrl: resolveBackendAssetUrl(item.avatarUrl),
      })),
    };
  }
}

export const hrisApiUserRolesClient = new HrisApiUserRolesClient();
