import { internalApiClient } from "@/components/clients/apiClient";
import type {
  CompanyCalendarAbsence,
  CompanyCalendarGroup,
  CompanyCalendarGrouping,
  CompanyCalendarMark,
  CompanyCalendarPeoplePage,
} from "@/models/calendar";
import type { FilterDTO } from "@/models/user/fields";

export type CompanyCalendarPeopleQuery = {
  cursor?: string;
  limit?: number;
  q?: string;
  filters?: FilterDTO[];
  /** One group of a grouped board. `id: null` is the "no value" group. */
  group?: { by: CompanyCalendarGrouping; id: string | null } | null;
  /** Only the people on approved leave that day (ISO). */
  offOn?: string | null;
};

export type CompanyCalendarGroupsQuery = {
  q?: string;
  filters?: FilterDTO[];
  groupBy: CompanyCalendarGrouping;
  offOn?: string | null;
};

export type CompanyCalendarMarksQuery = {
  from: string;
  to: string;
  userIds: string[];
};

/**
 * Rows and marks are two calls on purpose: they change for different reasons, and the roster's paging must not be
 * tied to the date window.
 */
export class CompanyCalendarService {
  /** POST for a read: it carries filter rows, which do not belong in a query string. */
  public async people(params: CompanyCalendarPeopleQuery): Promise<CompanyCalendarPeoplePage> {
    return internalApiClient.query<CompanyCalendarPeoplePage>("/calendar/company/people", {
      cursor: params.cursor ?? null,
      limit: params.limit ?? null,
      q: params.q ?? null,
      filters: params.filters?.length ? params.filters : null,
      groupBy: params.group?.by ?? null,
      groupId: params.group?.id ?? null,
      offOn: params.offOn ?? null,
    });
  }

  /** The count beside a saved view, inside the reader's own calendar scope. */
  public async count(params: {
    q?: string | null;
    filters?: FilterDTO[] | null;
    offOn?: string | null;
  }): Promise<number> {
    const res = await internalApiClient.query<{ total: number }>("/calendar/company/people/count", {
      q: params.q ?? null,
      filters: params.filters?.length ? params.filters : null,
      offOn: params.offOn ?? null,
    });
    return res.total;
  }

  /** The headers of a grouped board, each with its count — same search and filters as the rows. */
  public async groups(params: CompanyCalendarGroupsQuery): Promise<CompanyCalendarGroup[]> {
    return internalApiClient.query<CompanyCalendarGroup[]>("/calendar/company/groups", {
      q: params.q ?? null,
      filters: params.filters?.length ? params.filters : null,
      groupBy: params.groupBy,
      offOn: params.offOn ?? null,
    });
  }

  /** A read with a body: the id list is as long as the reader has scrolled. */
  public async marks(params: CompanyCalendarMarksQuery): Promise<CompanyCalendarMark[]> {
    return internalApiClient.query<CompanyCalendarMark[]>("/calendar/company/marks", {
      from: params.from,
      to: params.to,
      userIds: params.userIds,
    });
  }

  /** Leave on the same rows and window — a sibling of marks, cached under its own key. */
  public async absences(params: CompanyCalendarMarksQuery): Promise<CompanyCalendarAbsence[]> {
    return internalApiClient.query<CompanyCalendarAbsence[]>("/calendar/company/absences", {
      from: params.from,
      to: params.to,
      userIds: params.userIds,
    });
  }
}

export const companyCalendarService = new CompanyCalendarService();
