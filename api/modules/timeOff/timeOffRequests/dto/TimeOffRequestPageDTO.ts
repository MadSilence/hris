import type { TimeOffRequestDTO } from "./TimeOffRequestDTO";

/** A line of the company's list: a request and whose it is. */
export interface TimeOffRequestLineDTO {
  request: TimeOffRequestDTO;
  person: { id: string; firstName: string | null; lastName: string | null; preferredName: string | null; avatarUrl: string | null };
}

export interface TimeOffRequestPageDTO {
  rows: TimeOffRequestLineDTO[];
  hasMore: boolean;
}
