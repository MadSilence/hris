import { internalApiClient } from "@/components/clients/apiClient";
import type { TimeOffApproverPreview, TimeOffOverlap, TimeOffRequest, TimeOffRequestDuration, TimeOffRequestListFilters, TimeOffRequestPage } from "@/models/timeOff";
import type { TimeOffDayParts, TimeOffOverlapChoice } from "@/api/modules/timeOff/timeOffRequests/dto";

export class TimeOffRequestsService {
  public async previewDuration(
    assignmentId: string,
    startDate: string,
    endDate: string,
    parts: TimeOffDayParts = {},
    onOverlap?: TimeOffOverlapChoice,
    requestId?: string,
  ): Promise<TimeOffRequestDuration> {
    const qs = new URLSearchParams({
      assignmentId,
      startDate,
      endDate,
      ...(parts.startPart ? { startPart: parts.startPart } : {}),
      ...(parts.endPart ? { endPart: parts.endPart } : {}),
      ...(parts.fromHour !== undefined ? { fromHour: String(parts.fromHour) } : {}),
      ...(parts.toHour !== undefined ? { toHour: String(parts.toHour) } : {}),
      ...(onOverlap ? { onOverlap } : {}),
      ...(requestId ? { requestId } : {}),
    }).toString();
    return internalApiClient.get<TimeOffRequestDuration>(`/time-off/requests/duration?${qs}`);
  }

  public async previewApprovers(assignmentId: string, againstPolicy = false): Promise<TimeOffApproverPreview> {
    const qs = new URLSearchParams({ assignmentId, ...(againstPolicy ? { againstPolicy: "true" } : {}) }).toString();
    return internalApiClient.get<TimeOffApproverPreview>(`/time-off/requests/approvers?${qs}`);
  }

  public async listOverlaps(
    userId: string,
    startDate: string,
    endDate: string,
    department = false
  ): Promise<TimeOffOverlap[]> {
    const qs = new URLSearchParams({ userId, startDate, endDate, ...(department ? { department: "true" } : {}) }).toString();
    return internalApiClient.get<TimeOffOverlap[]>(`/time-off/overlaps?${qs}`);
  }

  public async listCompany(filters: TimeOffRequestListFilters, page: number): Promise<TimeOffRequestPage> {
    const qs = new URLSearchParams({ page: String(page) });
    if (filters.status) qs.set("status", filters.status);
    if (filters.policyId) qs.set("policyId", filters.policyId);
    if (filters.q) qs.set("q", filters.q);
    if (filters.belowLimit) qs.set("belowLimit", "true");
    return internalApiClient.get<TimeOffRequestPage>(`/time-off/requests?${qs}`);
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
