import { internalApiClient } from "@/components/clients/apiClient";
import type {
  DepartmentRestoreImpact,
  DepartmentTreeNode,
} from "@/models/departments";

export class DepartmentsService {
  public async tree(nested = true, includeArchived = false): Promise<DepartmentTreeNode[]> {
    const params = new URLSearchParams({ nested: String(nested) });
    if (includeArchived) params.set("includeArchived", "true");
    return internalApiClient.get<DepartmentTreeNode[]>(`/departments/tree?${params}`);
  }

  public async restoreImpact(id: string): Promise<DepartmentRestoreImpact> {
    return internalApiClient.get<DepartmentRestoreImpact>(`/departments/${id}/restore-impact`);
  }
}

export const departmentsService = new DepartmentsService();
