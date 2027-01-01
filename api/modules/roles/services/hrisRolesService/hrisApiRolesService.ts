import { Role } from "@/models/role/Role";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { CreateResponse, UpdateResponse } from "@/api/models/misc";
import { RoleDTO } from "@/api/modules/roles/dto/RoleDTO";
import { roleMapper } from "@/api/modules/roles/mappers/roleMapper";
import { DuplicateRoleRequest } from "@/api/modules/roles/dto/DuplicateRoleRequest";
import { CreateRoleRequest } from "@/api/modules/roles/dto/CreateRoleRequest";
import { UpdateRoleRequest } from "@/api/modules/roles/dto/UpdateRoleRequest";
import { RoleDeleteImpactDTO, RoleRestoreImpactDTO } from "@/api/modules/roles/dto/RoleDeleteImpactDTO";
import { RoleAccessPreviewDTO } from "@/api/modules/roles/dto/RoleAccessPreviewDTO";
import { NewEntity, UpdatedEntity } from "@/models/misc";
import {
  RolePermissionsDTO,
  UpdateRolePermissionsRequest,
  UpdateRolePermissionsResponse,
} from "@/api/modules/roles/dto/RolePermissionsDTO";
import {
  RoleFieldAccessDTO,
  UpdateRoleFieldAccessRequest,
  UpdateRoleFieldAccessResponse,
} from "@/api/modules/roles/dto/RoleFieldAccessDTO";

const BASE_PATH = "/roles";

export class HrisApiRolesService {
  /**
   * Archived roles are fetched too, like offices and legal entities: the list filters them out
   * behind a "Show archived" toggle, and the detail page needs the row to be able to restore it.
   */
  public async getRoles(includeArchived = true): Promise<Role[]> {
    const response = await hrisApiClient.get<RoleDTO[]>(`${BASE_PATH}${includeArchived ? "?includeArchived=true" : ""}`);
    return response.map((role) => roleMapper.mapRoleDTOtoRole(role));
  };

  public async previewRoleAccess(roleIds: string[]): Promise<RoleAccessPreviewDTO> {
    return hrisApiClient.post<RoleAccessPreviewDTO>(
      `${BASE_PATH}/preview`,
      { roleIds },
    );
  }

  public async getRoleDeleteImpact(roleId: string): Promise<RoleDeleteImpactDTO> {
    return hrisApiClient.get<RoleDeleteImpactDTO>(`${BASE_PATH}/${roleId}/delete-impact`);
  }

  public async getRoleRestoreImpact(roleId: string): Promise<RoleRestoreImpactDTO> {
    return hrisApiClient.get<RoleRestoreImpactDTO>(`${BASE_PATH}/${roleId}/restore-impact`);
  }

  public async archiveRole(id: string): Promise<UpdatedEntity> {
    const response = await hrisApiClient.post<UpdateResponse>(`${BASE_PATH}/${id}/archive`);
    return { id: response.id };
  }

  public async restoreRole(id: string): Promise<UpdatedEntity> {
    const response = await hrisApiClient.post<UpdateResponse>(`${BASE_PATH}/${id}/unarchive`);
    return { id: response.id };
  }

  public async getRolePermissions(roleId: string): Promise<RolePermissionsDTO> {
    return hrisApiClient.get<RolePermissionsDTO>(`${BASE_PATH}/${roleId}/permissions`);
  }

  public async updateRolePermissions(
    roleId: string,
    payload: UpdateRolePermissionsRequest,
  ): Promise<UpdateRolePermissionsResponse> {
    return hrisApiClient.put<UpdateRolePermissionsResponse, UpdateRolePermissionsRequest>(
      `${BASE_PATH}/${roleId}/permissions`,
      payload,
    );
  }

  public async getRoleFieldAccess(roleId: string): Promise<RoleFieldAccessDTO> {
    return hrisApiClient.get<RoleFieldAccessDTO>(`${BASE_PATH}/${roleId}/field-access`);
  }

  public async updateRoleFieldAccess(
    roleId: string,
    payload: UpdateRoleFieldAccessRequest,
  ): Promise<UpdateRoleFieldAccessResponse> {
    return hrisApiClient.put<UpdateRoleFieldAccessResponse, UpdateRoleFieldAccessRequest>(
      `${BASE_PATH}/${roleId}/field-access`,
      payload,
    );
  }

  public async createRole(payload: CreateRoleRequest): Promise<NewEntity> {
    const createResponse = await hrisApiClient.post<CreateResponse>(`${BASE_PATH}/create`, payload);

    return {
      id: createResponse.id,
    };
  };

  public async updateRoleName(id: string, request: UpdateRoleRequest): Promise<UpdatedEntity> {
    // Undefined fields are dropped so the backend leaves them alone — that is what makes editing
    // the description without touching the name (and vice versa) possible.
    const payload: Record<string, string | number> = {};
    if (request.newName !== undefined) payload.name = request.newName;
    if (request.description !== undefined) payload.description = request.description;
    if (request.version !== undefined) payload.version = request.version;

    const updateResponse = await hrisApiClient.patch<UpdateResponse>(`${BASE_PATH}/${id}`, payload);

    return {
      id: updateResponse.id,
    };
  };

  public async duplicateRole(id: string, payload: DuplicateRoleRequest): Promise<NewEntity> {
    const createResponse = await hrisApiClient.post<CreateResponse>(`${BASE_PATH}/${id}/duplicate`, payload);

    return {
      id: createResponse.id,
    };
  };

  public async exportRoles(format: "csv" | "xlsx"): Promise<Response> {
    return hrisApiClient.fetch(`${BASE_PATH}/export?format=${format}`);
  }

  public async exportRoleUsers(id: string, format: "csv" | "xlsx"): Promise<Response> {
    return hrisApiClient.fetch(`${BASE_PATH}/${id}/users/export?format=${format}`);
  }

  public async deleteRole(id: string): Promise<UpdatedEntity> {
    await hrisApiClient.post<UpdateResponse>(`${BASE_PATH}/${id}/delete`);
    return { id };
  }
}

export const hrisApiRolesService = new HrisApiRolesService();
