import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  TimeOffRequestDTO,
  CreateTimeOffRequestRequest,
  CancelTimeOffRequestRequest,
  CreateTimeOffRequestResponse,
  EditTimeOffRequestRequest,
  RejectTimeOffRequestRequest,
  TimeOffRequestDurationDTO,
  TimeOffOverlapDTO,
  TimeOffApproverPreviewDTO,
  TimeOffDecisionContextDTO,
  TimeOffDayParts,
} from "@/api/modules/timeOff/timeOffRequests/dto";
import { timeOffRequestMapper } from "@/api/modules/timeOff/timeOffRequests/mappers";
import { employeeTimeOffBalanceMapper } from "@/api/modules/timeOff/employeeTimeOffBalances/mappers/employeeTimeOffBalanceMapper";
import { UpdateResponse } from "@/api/models/misc";
import type { TimeOffDecisionContext, TimeOffRequest } from "@/models/timeOff";

export class HrisApiTimeOffRequestsClient {
  private readonly REQUESTS_PATH = "/time-off/requests";
  private readonly OVERLAPS_PATH = "/time-off/overlaps";
  private readonly USERS_PATH = "/users";

  public async create(
    body: CreateTimeOffRequestRequest
  ): Promise<CreateTimeOffRequestResponse> {
    return hrisApiClient.post<CreateTimeOffRequestResponse>(
      this.REQUESTS_PATH,
      body as unknown as Record<string, unknown>
    );
  }

  public async previewDuration(
    assignmentId: string,
    startDate: string,
    endDate: string,
    parts: TimeOffDayParts = {},
  ): Promise<TimeOffRequestDurationDTO> {
    // The halves ride only when there are some: absent is a whole day on the server too (TIME_OFF.md § "Half days" 3).
    const qs = new URLSearchParams({
      assignmentId,
      startDate,
      endDate,
      ...(parts.startPart ? { startPart: parts.startPart } : {}),
      ...(parts.endPart ? { endPart: parts.endPart } : {}),
    }).toString();
    return hrisApiClient.get<TimeOffRequestDurationDTO>(`${this.REQUESTS_PATH}/duration?${qs}`);
  }

  public async previewApprovers(assignmentId: string): Promise<TimeOffApproverPreviewDTO> {
    const qs = new URLSearchParams({ assignmentId }).toString();
    return hrisApiClient.get<TimeOffApproverPreviewDTO>(`${this.REQUESTS_PATH}/approvers?${qs}`);
  }

  public async listOverlaps(
    userId: string,
    startDate: string,
    endDate: string
  ): Promise<TimeOffOverlapDTO[]> {
    const qs = new URLSearchParams({ userId, startDate, endDate }).toString();
    return hrisApiClient.get<TimeOffOverlapDTO[]>(`${this.OVERLAPS_PATH}?${qs}`);
  }

  public async getById(id: string): Promise<TimeOffRequest> {
    const dto = await hrisApiClient.get<TimeOffRequestDTO>(
      `${this.REQUESTS_PATH}/${id}`
    );

    return timeOffRequestMapper.mapTimeOffRequestDTO(dto);
  }

  /** The request with everything its decision needs (WALK_QUESTIONS § 7). */
  public async getDecisionContext(id: string): Promise<TimeOffDecisionContext> {
    const dto = await hrisApiClient.get<TimeOffDecisionContextDTO>(`${this.REQUESTS_PATH}/${id}/decision-context`);
    return {
      request: timeOffRequestMapper.mapTimeOffRequestDTO(dto.request),
      requesterName: dto.requesterName,
      balance: dto.balance ? employeeTimeOffBalanceMapper.mapEmployeeTimeOffBalanceDTO(dto.balance) : null,
      otherLeave: timeOffRequestMapper.mapTimeOffRequestDTOs(dto.otherLeave),
      peersAway: dto.peersAway,
      awaitingYou: dto.awaitingYou,
      answeringAs: dto.answeringAs ?? null,
      answeringOnBehalfOfName: dto.answeringOnBehalfOfName ?? null,
      canDecideAnyway: dto.canDecideAnyway ?? false,
      steps: dto.steps ?? [],
      // Home's deck reads both ("wants 3 days of vacation", "3 working days"); the mapping dropped them (walk of 2026-11-19).
      leaveTypeName: dto.leaveTypeName ?? null,
      workingDays: dto.workingDays ?? false,
      chain: dto.chain ?? null,
      // Absent from an older backend: the cautious word, "Ask to cancel".
      cancelNeedsApproval: dto.cancelNeedsApproval ?? true,
      nextBalance: dto.nextBalance ? employeeTimeOffBalanceMapper.mapEmployeeTimeOffBalanceDTO(dto.nextBalance) : null,
      shortBalance: dto.shortBalance ?? false,
    };
  }

  /** What is waiting for my decision — deliberately personal, not a company-wide list. */
  public async listAwaitingMe(): Promise<TimeOffRequest[]> {
    const dtos = await hrisApiClient.get<TimeOffRequestDTO[]>(
      `${this.REQUESTS_PATH}/awaiting-me`
    );

    return timeOffRequestMapper.mapTimeOffRequestDTOs(dtos);
  }

  public async listByUserId(
    userId: string,
    filters?: { year?: number | null; status?: string | null }
  ): Promise<TimeOffRequest[]> {
    const qs = new URLSearchParams();
    if (filters?.year) qs.set("year", String(filters.year));
    if (filters?.status) qs.set("status", filters.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";

    const dtos = await hrisApiClient.get<TimeOffRequestDTO[]>(
      `${this.USERS_PATH}/${userId}/time-off-requests${suffix}`
    );

    return timeOffRequestMapper.mapTimeOffRequestDTOs(dtos);
  }

  public async cancel(
    id: string,
    body: CancelTimeOffRequestRequest
  ): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.REQUESTS_PATH}/${id}/cancel`,
      body as unknown as Record<string, unknown>
    );
  }

  /**
   * The approver's answer to a cancellation the employee asked for.
   *
   * Two calls rather than one with a flag, mirroring the backend: they are different decisions and
   * the journal should say which one was taken without anyone reading a boolean.
   */
  public async edit(
    id: string,
    body: EditTimeOffRequestRequest
  ): Promise<UpdateResponse> {
    return hrisApiClient.patch<UpdateResponse>(
      `${this.REQUESTS_PATH}/${id}`,
      body as unknown as Record<string, unknown>
    );
  }

  public async confirmCancellation(id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.REQUESTS_PATH}/${id}/cancellation/confirm`
    );
  }

  public async declineCancellation(id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.REQUESTS_PATH}/${id}/cancellation/decline`
    );
  }

  public async approve(id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.REQUESTS_PATH}/${id}/approve`
    );
  }

  public async reject(
    id: string,
    body: RejectTimeOffRequestRequest
  ): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.REQUESTS_PATH}/${id}/reject`,
      body as unknown as Record<string, unknown>
    );
  }

  /** Approve Anyway: an administrator decides over the chain, whatever steps are still open. */
  public async approveAnyway(id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(`${this.REQUESTS_PATH}/${id}/approve-anyway`);
  }

  /** Reject Anyway: the same override, the other answer — with a reason, as any rejection. */
  public async rejectAnyway(id: string, body: RejectTimeOffRequestRequest): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.REQUESTS_PATH}/${id}/reject-anyway`,
      body as unknown as Record<string, unknown>
    );
  }
}

export const hrisApiTimeOffRequestsClient =
  new HrisApiTimeOffRequestsClient();