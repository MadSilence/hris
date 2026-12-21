import type { TimeOffRequest } from "./TimeOffRequest";

/** A line of the company's list: a request and whose it is. */
export interface TimeOffRequestLine {
  request: TimeOffRequest;
  person: { id: string; firstName: string | null; lastName: string | null; preferredName: string | null; avatarUrl: string | null };
}

export interface TimeOffRequestPage {
  rows: TimeOffRequestLine[];
  hasMore: boolean;
}

export interface TimeOffRequestListFilters {
  status?: string | null;
  policyId?: string | null;
  /** Part of a person's name. */
  q?: string;
}
