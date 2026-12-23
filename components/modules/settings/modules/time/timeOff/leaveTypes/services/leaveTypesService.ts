import { internalApiClient } from "@/components/clients/apiClient";
import type { LeaveType } from "@/models/timeOff";
import type { LeaveTypeArchiveImpactDTO } from "@/api/modules/timeOff/leaveTypes/dto";

export class LeaveTypesService {
  public async list(): Promise<LeaveType[]> {
    return internalApiClient.get<LeaveType[]>("/time-off/leave-types");
  }

  public async archiveImpact(id: string, movingTo: string | null): Promise<LeaveTypeArchiveImpactDTO> {
    return internalApiClient.get<LeaveTypeArchiveImpactDTO>(`/time-off/leave-types/${id}/archive-impact${movingTo ? `?movingTo=${encodeURIComponent(movingTo)}` : ""}`);
  }

  public async getById(id: string): Promise<LeaveType> {
    return internalApiClient.get<LeaveType>(`/time-off/leave-types/${id}`);
  }
}

export const leaveTypesService = new LeaveTypesService();
