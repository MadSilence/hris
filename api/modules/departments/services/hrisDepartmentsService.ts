import { hrisApiDepartmentsClient } from "@/api/modules/departments/clients";
import type { CreateDepartmentRequest, UpdateDepartmentRequest, MoveDepartmentRequest } from "@/api/modules/departments/dto";
import type { CreateResponse, UpdateResponse } from "@/api/models/misc";
import type { Department, DepartmentTreeNode } from "@/models/departments";

export class HrisDepartmentsService {
  public async list(): Promise<Department[]> {
    return hrisApiDepartmentsClient.list();
  }

  public async tree(includeArchived?: boolean): Promise<DepartmentTreeNode[]> {
    return hrisApiDepartmentsClient.tree(includeArchived);
  }

  public async create(body: CreateDepartmentRequest): Promise<CreateResponse> {
    return hrisApiDepartmentsClient.create(body);
  }

  public async update(id: string, body: UpdateDepartmentRequest): Promise<UpdateResponse> {
    return hrisApiDepartmentsClient.update(id, body);
  }

  public async move(id: string, body: MoveDepartmentRequest): Promise<UpdateResponse> {
    return hrisApiDepartmentsClient.move(id, body);
  }
}

export const hrisDepartmentsService = new HrisDepartmentsService();
