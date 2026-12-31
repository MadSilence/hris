import { hrisApiTimeOffRequestsClient } from "@/api/modules/timeOff/timeOffRequests/clients";
import type {
  ApproveTimeOffRequestRequest,
  CreateTimeOffRequestRequest,
  CancelTimeOffRequestRequest,
  CreateTimeOffRequestResponse,
  PastLeaveDTO,
  EditTimeOffRequestRequest,
  RejectTimeOffRequestRequest,
  TimeOffRequestDurationDTO,
  TimeOffOverlapDTO,
  TimeOffApproverPreviewDTO,
  TimeOffDayParts, TimeOffOverlapChoice,
} from "@/api/modules/timeOff/timeOffRequests/dto";
import { UpdateResponse } from "@/api/models/misc";
import type { TimeOffDecisionContext, TimeOffRequest, TimeOffRequestListFilters, TimeOffRequestPage, } from "@/models/timeOff";

export class HrisTimeOffRequestsService {
  public async create(
    body: CreateTimeOffRequestRequest
  ): Promise<CreateTimeOffRequestResponse> {
    return hrisApiTimeOffRequestsClient.create(body);
  }

  public async previewDuration(
    assignmentId: string,
    startDate: string,
    endDate: string,
    parts: TimeOffDayParts = {},
    onOverlap?: TimeOffOverlapChoice,
    requestId?: string,
  ): Promise<TimeOffRequestDurationDTO> {
    return hrisApiTimeOffRequestsClient.previewDuration(assignmentId, startDate, endDate, parts, onOverlap, requestId);
  }

  public async previewApprovers(assignmentId: string, againstPolicy = false): Promise<TimeOffApproverPreviewDTO> {
    return hrisApiTimeOffRequestsClient.previewApprovers(assignmentId, againstPolicy);
  }

  public async listOverlaps(
    userId: string,
    startDate: string,
    endDate: string,
    department = false
  ): Promise<TimeOffOverlapDTO[]> {
    return hrisApiTimeOffRequestsClient.listOverlaps(userId, startDate, endDate, department);
  }

  public async getDecisionContext(id: string): Promise<TimeOffDecisionContext> {
    return hrisApiTimeOffRequestsClient.getDecisionContext(id);
  }

  public async listCompany(filters: TimeOffRequestListFilters, page: number): Promise<TimeOffRequestPage> {
    return hrisApiTimeOffRequestsClient.listCompany(filters, page);
  }

  public async listAwaitingMe(): Promise<TimeOffRequest[]> {
    return hrisApiTimeOffRequestsClient.listAwaitingMe();
  }

  public async listPastLeaves(userId: string): Promise<PastLeaveDTO[]> {
    return hrisApiTimeOffRequestsClient.listPastLeaves(userId);
  }

  public async listByUserId(
    userId: string,
    filters?: { year?: number | null; status?: string | null }
  ): Promise<TimeOffRequest[]> {
    return hrisApiTimeOffRequestsClient.listByUserId(userId, filters);
  }

  public async cancel(
    id: string,
    body: CancelTimeOffRequestRequest
  ): Promise<UpdateResponse> {
    return hrisApiTimeOffRequestsClient.cancel(id, body);
  }

  public async edit(
    id: string,
    body: EditTimeOffRequestRequest
  ): Promise<UpdateResponse> {
    return hrisApiTimeOffRequestsClient.edit(id, body);
  }

  public async confirmCancellation(id: string): Promise<UpdateResponse> {
    return hrisApiTimeOffRequestsClient.confirmCancellation(id);
  }

  public async declineCancellation(id: string): Promise<UpdateResponse> {
    return hrisApiTimeOffRequestsClient.declineCancellation(id);
  }

  public async withdrawCancellation(id: string): Promise<UpdateResponse> {
    return hrisApiTimeOffRequestsClient.withdrawCancellation(id);
  }

  public async approve(id: string, body?: ApproveTimeOffRequestRequest): Promise<UpdateResponse> {
    return hrisApiTimeOffRequestsClient.approve(id, body);
  }

  public async reject(
    id: string,
    body: RejectTimeOffRequestRequest
  ): Promise<UpdateResponse> {
    return hrisApiTimeOffRequestsClient.reject(id, body);
  }

  /** An administrator's decision over the chain — Approve Anyway, or Reject Anyway with an optional comment. */
  public async decideAnyway(
    id: string,
    decision: "APPROVE" | "REJECT",
    comment?: string,
    notifyApprovers?: boolean,
    version?: number | null,
  ): Promise<UpdateResponse> {
    return decision === "APPROVE"
      ? hrisApiTimeOffRequestsClient.approveAnyway(id, notifyApprovers)
      : hrisApiTimeOffRequestsClient.rejectAnyway(id, { ...(comment ? { comment } : {}), ...(version == null ? {} : { version }) });
  }
}

export const hrisTimeOffRequestsService = new HrisTimeOffRequestsService();