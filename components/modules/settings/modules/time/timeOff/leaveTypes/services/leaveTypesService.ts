import { internalApiClient } from "@/components/clients/apiClient";
import type { LeaveType } from "@/models/timeOff";
import type { LeaveTypeArchiveImpactDTO } from "@/api/modules/timeOff/leaveTypes/dto";

export class LeaveTypesService {
  public async list(): Promise<LeaveType[]> {
    return internalApiClient.get<LeaveType[]>("/time-off/leave-types");
  }

  public async archiveImpact(id: string): Promise<LeaveTypeArchiveImpactDTO> {
    return internalApiClient.get<LeaveTypeArchiveImpactDTO>(`/time-off/leave-types/${id}/archive-impact`);
  }

  public async getById(id: string): Promise<LeaveType> {
    return internalApiClient.get<LeaveType>(`/time-off/leave-types/${id}`);
  }
}

export const leaveTypesService = new LeaveTypesService();
