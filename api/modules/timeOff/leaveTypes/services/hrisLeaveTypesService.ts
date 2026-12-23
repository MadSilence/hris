import type {
  CreateLeaveTypeRequest,
  LeaveTypeArchiveImpactDTO,
  UpdateLeaveTypeRequest,
} from "@/api/modules/timeOff/leaveTypes/dto";
import { CreateResponse, UpdateResponse } from "@/api/models/misc";
import { hrisApiLeaveTypesClient } from "@/api/modules/timeOff/leaveTypes/clients/";
import { LeaveType } from "@/models/timeOff";

export class HrisLeaveTypesService {
  public async create(body: CreateLeaveTypeRequest): Promise<CreateResponse> {
    return hrisApiLeaveTypesClient.create(body);
  }

  public async list(includeArchived = true): Promise<LeaveType[]> {
    return hrisApiLeaveTypesClient.list(includeArchived);
  }

  public async getById(id: string): Promise<LeaveType> {
    return hrisApiLeaveTypesClient.getById(id);
  }

  public async update(
    id: string,
    body: UpdateLeaveTypeRequest
  ): Promise<UpdateResponse> {
    return hrisApiLeaveTypesClient.update(id, body);
  }

  public async restore(id: string): Promise<UpdateResponse> {
    return hrisApiLeaveTypesClient.restore(id);
  }

  public async archiveImpact(id: string, movingTo: string | null): Promise<LeaveTypeArchiveImpactDTO> {
    return hrisApiLeaveTypesClient.archiveImpact(id, movingTo);
  }

  public async archive(id: string): Promise<UpdateResponse> {
    return hrisApiLeaveTypesClient.archive(id);
  }

  public async moveAndArchive(id: string, targetId: string): Promise<UpdateResponse> {
    return hrisApiLeaveTypesClient.moveAndArchive(id, targetId);
  }

  public async reorder(ids: string[]): Promise<void> {
    await hrisApiLeaveTypesClient.reorder(ids);
  }

  public async delete(id: string): Promise<void> {
    await hrisApiLeaveTypesClient.delete(id);
  }
}

export const hrisLeaveTypesService = new HrisLeaveTypesService();
