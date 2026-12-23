import { hrisApiUserRolesClient } from "@/api/modules/roles/clients/hrisApiUserRolesClient";
import { roleMapper } from "@/api/modules/roles/mappers/roleMapper";
import { Role } from "@/models/role/Role";
import type { RoleStart } from "@/models/role/RoleStart";
import { UsersSearchResponseDTO } from "@/models/user/fields";

export class HrisUserRolesService {
  public async getUserRoles(userId: string): Promise<Role[]> {
    const dtos = await hrisApiUserRolesClient.getUserRoles(userId);
    return dtos.map(roleMapper.mapRoleDTOtoRole);
  }

  public async getRoleUsers(
    roleId: string,
    params: { q?: string | null; cursor?: string | null; limit?: number },
  ): Promise<UsersSearchResponseDTO> {
    return hrisApiUserRolesClient.getRoleUsers(roleId, params);
  }

  public async getRoleStarts(roleId: string): Promise<RoleStart[]> {
    return hrisApiUserRolesClient.getRoleStarts(roleId);
  }

  public async moveRoleStart(roleId: string, userId: string, from: string): Promise<void> {
    await hrisApiUserRolesClient.moveRoleStart(roleId, userId, from);
  }

  public async cancelRoleStart(roleId: string, userId: string): Promise<void> {
    await hrisApiUserRolesClient.cancelRoleStart(roleId, userId);
  }

  public async assignRole(userId: string, roleId: string): Promise<void> {
    await hrisApiUserRolesClient.assignRole(userId, roleId);
  }

  public async changeRoles(userId: string, give: string[], take: string[]): Promise<void> {
    if (give.length === 0 && take.length === 0) return;
    await hrisApiUserRolesClient.changeRoles(userId, give, take);
  }

  public async removeRole(userId: string, roleId: string): Promise<void> {
    await hrisApiUserRolesClient.removeRole(userId, roleId);
  }
}

export const hrisUserRolesService = new HrisUserRolesService();
