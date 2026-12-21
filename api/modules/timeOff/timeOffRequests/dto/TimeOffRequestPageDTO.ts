import type { TimeOffRequestDTO } from "./TimeOffRequestDTO";

export type TimeOffRequestPageDTO = {
  rows: {
    request: TimeOffRequestDTO;
    person: { id: string; firstName: string | null; lastName: string | null; preferredName: string | null; avatarUrl: string | null };
  }[];
  hasMore: boolean;
};
