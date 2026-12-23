type Person = { userId: string; name: string; avatarUrl: string | null };

/** Who a request would go to: whoever is asked first, and one person for each step in its order. */
export type TimeOffApproverPreview = {
  deciders: Person[];
  steps: Person[];
  /** Each step waits for the one before it; otherwise all are asked at once. */
  ordered: boolean;
};
