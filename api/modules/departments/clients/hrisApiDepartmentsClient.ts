import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  DepartmentDTO,
  DepartmentTreeNodeDTO,
  CreateDepartmentRequest,
  UpdateDepartmentRequest,
  MoveDepartmentRequest,
} from "@/api/modules/departments/dto";
import { departmentMapper } from "@/api/modules/departments/mappers";
import type { CreateResponse, UpdateResponse } from "@/api/models/misc";
import type {
  Department,
  DepartmentTreeNode,
} from "@/models/departments";

export class HrisApiDepartmentsClient {
  private readonly BASE_PATH = "/departments";

  public async list(): Promise<Department[]> {
    const dtos = await hrisApiClient.get<DepartmentDTO[]>(this.BASE_PATH);
    return departmentMapper.mapDTOs(dtos);
  }

  public async tree(includeArchived = false): Promise<DepartmentTreeNode[]> {
    const params = new URLSearchParams();
    if (includeArchived) params.set("includeArchived", "true");
    const dtos = await hrisApiClient.get<DepartmentTreeNodeDTO[]>(
      `${this.BASE_PATH}/tree?${params}`
    );
    return departmentMapper.mapTreeNodeDTOs(dtos);
  }

  public async create(body: CreateDepartmentRequest): Promise<CreateResponse> {
    return hrisApiClient.post<CreateResponse>(this.BASE_PATH, { ...body });
  }

  public async update(id: string, body: UpdateDepartmentRequest): Promise<UpdateResponse> {
    return hrisApiClient.patch<UpdateResponse>(`${this.BASE_PATH}/${id}`, { ...body });
  }

  public async move(id: string, body: MoveDepartmentRequest): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.BASE_PATH}/${id}/move`,
      body as unknown as Record<string, unknown>,
    );
  }
}

export const hrisApiDepartmentsClient = new HrisApiDepartmentsClient();
