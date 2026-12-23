import type { EffectiveAccess } from "@/models/access";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { UserDTO, type GroupOptionDTO, type PeopleGroupingParam } from "@/api/modules/users/dto";
import { GetUsersArgs, UsersSearchArgs } from "@/api/modules/users/services/hrisUsersService";
import { userMapper } from "@/api/modules/users/mappers/userMapper";
import { FieldDTO, UsersSearchRequest, UsersSearchResponseDTO } from "@/models/user/fields";
import { User } from "@/models/user/User";
import { OrgChartUser } from "@/models/orgChart/OrgChartUser";
import type { OrgChartUnit, OrgChartUnitType } from "@/models/orgChart/OrgChartUnit";
import { CreateResponse } from "@/api/models/misc";
import type { PeopleExportRequest } from "@/models/user/peopleExport";

export type TerminationReason = "VOLUNTARY" | "INVOLUNTARY" | "END_OF_CONTRACT";

/** End employment. Only the last day is needed; nothing changes for the person until it has passed. */
export type TerminatePayload = {
  lastWorkingDay: string;
  noticeGivenOn: string | null;
  type: TerminationReason | null;
  canBeRehired: boolean | null;
  /** Free text: why the person leaves. */
  reason: string | null;
  /** Whom the leaver's work goes to on the last day, per group; null for a group is the direct manager. */
  reassign: LeaverReassignment | null;
};

/** Whom each group of a leaver's decisions goes to (`LeaverDecisionsDTOs.LeaverReassignment`). */
export type LeaverReassignment = {
  requestsTo: string | null;
  tasksTo: string | null;
  policiesTo: string | null;
  processesTo: string | null;
  /** "Keep with {name}": the group stays with the leaver and nothing moves. */
  keepRequests: boolean;
  keepTasks: boolean;
  keepPolicies: boolean;
  keepProcesses: boolean;
};

type Ref = { id: string; name: string | null };

/** What was waiting on the leaver, by group, each with the default it goes to when nobody is chosen. */
export type LeaverDecisionsDTO = {
  requests: {
    requestId: string;
    requester: Ref | null;
    startDate: string;
    endDate: string;
    status: string;
  }[];
  tasks: { taskId: string; title: string; subject: Ref | null; defaultAssignee: Ref | null }[];
  policies: { policyId: string; policyName: string | null; approvalOrder: number }[];
  /** Running onboardings and offboardings the leaver manages; unchosen, they go to the leaver's own manager. */
  processes?: { processId: string; type: string | null; subject: Ref | null; defaultManager: Ref | null }[];
};

/** The kinds of what a person looks after that can be given to somebody else. */
export type HandOverKind = "REQUESTS" | "TASKS" | "POLICIES" | "PROCESSES";

/** What terminating will change — shown in the confirmation before anything happens. */
export type TerminationImpactDTO = {
  rolesToRevoke: number;
  policyAssignmentsToEnd: number;
  directReportsToReassign: number;
  reportsMoveTo: { id: string; name: string } | null;
  /** The day the effects land — the last working day asked about, or the recorded one. */
  effectiveOn?: string | null;
  /** Approved leave running past the last working day: cancelled, or cut at that day, when it applies. */
  approvedLeaveAfterLastDay?: number;
  /** Requests waiting on this person's decision, which nobody else can answer once their roles go. */
  requestsAwaitingTheirDecision?: number;
  /** The leaver's-decisions step: what the dialog lists and reassigns. */
  decisions?: LeaverDecisionsDTO | null;
};

/** What deleting a profile takes with it, and the refusal waiting for it if there is one. */
export type PersonDeleteImpactDTO = {
  name: string;
  /** Null when Delete may go ahead; otherwise the code that will refuse it (U00022, U00023). */
  refusal: string | null;
  /** Time off policies naming them as approver: Delete then asks who takes those steps. */
  approverInPolicies: string[];
  /** Unanswered requests with a step of theirs still to sign; they go with the steps. */
  approverRequestsWaiting: number;
  timeOffRequests: number;
  balances: number;
  policyAssignments: number;
  assignmentRecords: number;
  jobHistoryEntries: number;
  documentsToTrash: number;
  processesDeleted: number;
  approvalsSignedForOthers: number;
  directReports: number;
  reportsMoveTo: string | null;
  /** Salary rows that go with the person. */
  salaryChanges?: number;
  /** Closed pay periods stored for the person, which go too. */
  payPeriods?: number;
  /** Reviews written about the person. */
  reviews: number;
  /** Notes about the person. */
  notes: number;
  attendanceEntries: number;
  formAnswers: number;
  /** Fields of the profile that hold a value. */
  fieldValues: number;
  hubAgreements: number;
  /** Reports of theirs nobody else sees; a shared one stays. */
  privateReports: number;
};

/** A new person needs a first and last name; everything else is optional and a draft is the result. */
export type CreateUserPayload = {
  firstName: string;
  lastName: string;
  email?: string | null;
  hireDate?: string | null;
  /** Required by the server of somebody who manages only part of the company. */
  departmentId?: string | null;
};

/** Invite now (no `sendOn`) or on a day; `email` fills a missing address or corrects it. */
export type InviteUserPayload = {
  email?: string | null;
  sendOn?: string | null;
};

export type InviteStateDTO = {
  accountStatus: string;
  inviteSentAt: string | null;
  scheduledFor: string | null;
};

/**
 * Partial patch: an omitted field is left as is. The backend never clears from here, but for the preferred name and
 * the pronouns, which an empty string clears.
 */
export type UpdateUserPayload = {
  firstName?: string;
  lastName?: string;
  email?: string;
  hireDate?: string;
  probationEnd?: string;
  /** `IN_PROGRESS` gives the status back to the end date. */
  probationStatus?: string;
  dateOfBirth?: string;
  /** An empty string clears it — "goes by their first name". */
  preferredName?: string;
  /** SHE / HE / THEY; an empty string clears it ("not said"). */
  pronouns?: string;
  /** A code of `GENDERS`; an empty string clears it ("not stated"). */
  gender?: string;
  /** The last day of a fixed-term contract; emptied by naming it in `clear`. */
  contractEnd?: string;
  /** The version the profile was opened at. */
  version?: number;
};

/** The values `PATCH /users/{id}` can empty — by name, because a null value means "leave it alone". */
export type PatchUserClearable = "managerId" | "jobId" | "officeId" | "legalEntityId" | "contractEnd" | "probationEnd" | "dateOfBirth";

/**
 * `PATCH /users/{id}` — everything the profile edits, in one request and one transaction. Omitted means
 * untouched; a reference is emptied by naming it in `clear`; a custom value is cleared by sending
 * `null` for it in `attributes`.
 */
export type PatchUserPayload = UpdateUserPayload & {
  managerId?: string;
  jobId?: string;
  officeId?: string;
  legalEntityId?: string;
  /** Required on the profile: never cleared from here. */
  departmentId?: string;
  /** The teams the person is in afterwards, all of them; an empty list is refused while they are in one. */
  teamIds?: string[];
  /** One of `EMPLOYMENT_TYPES`; never cleared from here. */
  employmentType?: string;
  clear?: PatchUserClearable[];
  /** Custom attribute values by attribute id. */
  attributes?: Record<string, unknown>;
};

export class HrisApiUsersClient {
  private readonly BASE_PATH: string = '/users';

  public async getUsers(
    args?: GetUsersArgs
  ): Promise<User[] | { items: User[]; nextCursor?: string | null }> {
    const params = new URLSearchParams();
    if (args?.limit) params.set("limit", String(args.limit));
    if (args?.cursor) params.set("cursor", args.cursor);
    if (args?.q) params.set("q", args.q);
    if (args?.sortField) params.set("sortField", args.sortField);
    if (args?.sortDir) params.set("sortDir", args.sortDir);

    const path = `${this.BASE_PATH}${params.toString() ? `?${params.toString()}` : ""}`;

    const res = await hrisApiClient.get<{ items: UserDTO[]; nextCursor?: string | null } | UserDTO[]>(path);
    if (Array.isArray(res)) {
      return res.map((u) => userMapper.mapUserDTOtoUser(u));
    }
    return {
      items: res.items.map((u) => userMapper.mapUserDTOtoUser(u)),
      nextCursor: res.nextCursor ?? null,
    };
  }

  public async getUser(id: string) {
    const dto = await hrisApiClient.get<UserDTO>(`${this.BASE_PATH}/${id}`);
    return userMapper.mapUserDTOtoUser(dto);
  }

  /** What the caller may see and do, as the server works it out. */
  public async getOwnAccess(): Promise<EffectiveAccess> {
    return hrisApiClient.get<EffectiveAccess>("/me/access");
  }

  public async createUser(payload: CreateUserPayload): Promise<CreateResponse> {
    return hrisApiClient.post<CreateResponse>(`${this.BASE_PATH}/create`, { ...payload });
  }

  /** People who exist only as a draft — every other list leaves them out. */
  public async getDrafts(): Promise<User[]> {
    const res = await hrisApiClient.get<UserDTO[]>(`${this.BASE_PATH}/drafts`);
    return res.map((u) => userMapper.mapUserDTOtoUser(u));
  }

  public async invite(id: string, payload: InviteUserPayload): Promise<InviteStateDTO> {
    return hrisApiClient.post<InviteStateDTO>(`${this.BASE_PATH}/${id}/invite`, { ...payload });
  }

  public async cancelInvite(id: string): Promise<InviteStateDTO> {
    return hrisApiClient.post<InviteStateDTO>(`${this.BASE_PATH}/${id}/invite/cancel`);
  }

  public async patchUser(id: string, payload: PatchUserPayload): Promise<void> {
    await hrisApiClient.patch<void>(`${this.BASE_PATH}/${id}`, { ...payload });
  }

  public async changeStatus(id: string, status: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/status`, { status });
  }

  public async getTerminationImpact(id: string, lastWorkingDay?: string | null): Promise<TerminationImpactDTO> {
    const query = lastWorkingDay ? `?lastWorkingDay=${encodeURIComponent(lastWorkingDay)}` : "";
    return hrisApiClient.get<TerminationImpactDTO>(`${this.BASE_PATH}/${id}/termination-impact${query}`);
  }

  public async getDeleteImpact(id: string): Promise<PersonDeleteImpactDTO> {
    return hrisApiClient.get<PersonDeleteImpactDTO>(`${this.BASE_PATH}/${id}/delete-impact`);
  }

  public async terminate(id: string, payload: TerminatePayload): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/terminate`, { ...payload });
  }

  /** `approverStepsTo` takes the approval steps that name the person; needed only when a policy does. */
  public async deleteUser(id: string, approverStepsTo: string | null): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/delete`, { approverStepsTo });
  }

  public async handOver(id: string, to: string, what: HandOverKind[]): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/hand-over`, { to, what });
  }

  /** Ends the person's ability to sign in. `PEOPLE.PROFILE` BLOCK, not MANAGE. */
  public async block(id: string, reason?: string | null): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/block`, { reason: reason ?? null });
  }

  public async unblock(id: string, reason?: string | null): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/unblock`, { reason: reason ?? null });
  }

  /** Mails the person a link to set a new password — the one thing that lifts a sign-in lock. */
  public async sendPasswordReset(id: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/password-reset`);
  }

  /** *Set to inactive*: archived without a termination, the sign-in ended. U00041 on yourself. */
  public async setInactive(id: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/set-inactive`);
  }

  /** *Set to active*: an inactive person back, the block their leaving placed lifted. */
  public async setActive(id: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/set-active`);
  }

  /** Lifts a sign-in lock or a temporary restriction; the password stays. */
  public async unlock(id: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/unlock`);
  }

  public async updateUserAttributes(
    id: string,
    values: Record<string, unknown>
  ): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/attributes`, { values });
  }

  public async searchUsers(
    args: UsersSearchArgs
  ): Promise<{ items: User[]; nextCursor?: string | null }> {
    const body = {
      limit: args.limit ?? 100,
      cursor: args.cursor ?? null,
      q: args.q ?? null,
      sortField: args.sortField ?? "first_name",
      sortDir: args.sortDir ?? "asc",
      filters: args.filters ?? [],
      selectedFields: args.selectedFields ?? [],
      drafts: args.drafts ?? null,
      samples: args.samples ?? null,
    };

    const res = await hrisApiClient.post<{ items: UserDTO[]; nextCursor?: string | null }>(
      `${this.BASE_PATH}/search`,
      body
    );

    return {
      items: res.items.map((u) => userMapper.mapUserDTOtoUser(u)),
      nextCursor: res.nextCursor ?? null,
    };
  }

  async draftCount(): Promise<{ count: number }> {
    return hrisApiClient.get<{ count: number }>(`${this.BASE_PATH}/drafts/count`);
  }

  /** The People table's view as a file. The raw response, so the route can stream it on. */
  async exportUsers(body: PeopleExportRequest): Promise<Response> {
    return hrisApiClient.postForBinary(`${this.BASE_PATH}/export?format=${body.format}`, body);
  }

  async getFields(): Promise<FieldDTO[]> {
    return hrisApiClient.get<FieldDTO[]>(`${this.BASE_PATH}/fields`);
  }

  /** The values the People table's Group bands are named from, for a reader of the grouping's field. */
  async getGroupOptions(by: PeopleGroupingParam): Promise<GroupOptionDTO[]> {
    return hrisApiClient.get<GroupOptionDTO[]>(`${this.BASE_PATH}/group-options?by=${by}`);
  }

  async search(body: UsersSearchRequest): Promise<UsersSearchResponseDTO> {
    return hrisApiClient.post<UsersSearchResponseDTO>(`${this.BASE_PATH}/search`, body);
  }

  /** How many rows the table holds for this search — the N of "Select all N matching". */
  async searchCount(body: UsersSearchRequest): Promise<{ count: number }> {
    return hrisApiClient.post<{ count: number }>(`${this.BASE_PATH}/search/count`, body);
  }

  async orgChart(): Promise<OrgChartUser[]> {
    return hrisApiClient.get<OrgChartUser[]>(`${this.BASE_PATH}/org-chart`);
  }

  async orgChartUnits(type: OrgChartUnitType): Promise<OrgChartUnit[]> {
    return hrisApiClient.get<OrgChartUnit[]>(`${this.BASE_PATH}/org-chart/units?type=${type}`);
  }

  async setManager(userId: string, managerId: string | null): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/${userId}/manager`, { managerId });
  }
}

export const hrisApiUsersClient = new HrisApiUsersClient();
