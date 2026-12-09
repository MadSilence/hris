import { RoleDTO } from "@/api/modules/roles/dto/RoleDTO";
import { Role } from "@/models/role/Role";

export class RoleMapper {
  public mapRoleDTOtoRole(dto: RoleDTO): Role {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
      archivedAt: dto.archivedAt ?? null,
      description: dto.description || undefined,
    };
  }
}

export const roleMapper = new RoleMapper();
