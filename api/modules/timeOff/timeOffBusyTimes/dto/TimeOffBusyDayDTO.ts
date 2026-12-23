/** A day somebody asks for that a busy time holds. */
export interface TimeOffBusyDayDTO {
  date: string;
  name: string;
  note: string | null;
  /** Leave cannot be taken on it; otherwise whoever approves decides. */
  stops: boolean;
  /** Nobody can be away on it, rather than enough people already are. */
  closed: boolean;
  /** How many others are away on it; 0 on a closed day. */
  away: number;
  /** The team or department they are counted in; null for the whole company. */
  group: string | null;
}

export interface TimeOffBusyDaysQuery {
  userId: string;
  policyId: string;
  startDate: string;
  endDate: string;
}
