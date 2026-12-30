interface Person { userId: string; name: string; givenName: string; avatarUrl: string | null }

/**
 * Who a request would go to, before it is filed — "Goes to …" in the request form. The people who may
 * decide the first step today, the approver first; empty when nobody resolves.
 */
export interface TimeOffApproverPreviewDTO {
  deciders: Person[];
  /** One person for each step, in its order. */
  steps: Person[];
  /** Each step waits for the one before it; otherwise all are asked at once. */
  ordered: boolean;
}
