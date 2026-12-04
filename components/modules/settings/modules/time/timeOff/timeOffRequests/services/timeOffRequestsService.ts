import { internalApiClient } from "@/components/clients/apiClient";
import type { TimeOffApproverPreview, TimeOffOverlap, TimeOffRequest, TimeOffRequestDuration } from "@/models/timeOff";
import type { TimeOffDayParts } from "@/api/modules/timeOff/timeOffRequests/dto";

export class TimeOffRequestsService {
  public async previewDuration(
    assignmentId: string,
    startDate: string,
    endDate: string,
    parts: TimeOffDayParts = {},
  ): Promise<TimeOffRequestDuration> {
    const qs = new URLSearchParams({
      assignmentId,
      startDate,
      endDate,
      ...(parts.startPart ? { startPart: parts.startPart } : {}),
      ...(parts.endPart ? { endPart: parts.endPart } : {}),
    }).toString();
    return internalApiClient.get<TimeOffRequestDuration>(`/time-off/requests/duration?${qs}`);
  }

  public async previewApprovers(assignmentId: string): Promise<TimeOffApproverPreview> {
    const qs = new URLSearchParams({ assignmentId }).toString();
    return internalApiClient.get<TimeOffApproverPreview>(`/time-off/requests/approvers?${qs}`);
  }

  public async listOverlaps(
    userId: string,
    startDate: string,
    endDate: string
  ): Promise<TimeOffOverlap[]> {
    const qs = new URLSearchParams({ userId, startDate, endDate }).toString();
    return internalApiClient.get<TimeOffOverlap[]>(`/time-off/overlaps?${qs}`);
  }

  public async getById(id: string): Promise<TimeOffRequest> {
    return internalApiClient.get<TimeOffRequest>(`/time-off/requests/${id}`);
  }

  public async listByUserId(
    userId: string,
    filters?: { year?: number | null; status?: string | null },
  ): Promise<TimeOffRequest[]> {
    const qs = new URLSearchParams();
    if (filters?.year) qs.set("year", String(filters.year));
    if (filters?.status) qs.set("status", filters.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";

    return internalApiClient.get<TimeOffRequest[]>(
      `/users/${userId}/time-off-requests${suffix}`,
    );
  }

  /** What is waiting for my decision. */
  public async listAwaitingMe(): Promise<TimeOffRequest[]> {
    return internalApiClient.get<TimeOffRequest[]>("/time-off/requests/awaiting-me");
  }
}

export const timeOffRequestsService = new TimeOffRequestsService();
