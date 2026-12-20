/** Mirrors `ApprovalDelegationDTOs` on the backend: "Delegate approvals" on a person's own preferences. */
export type DelegationSource = "MANUAL" | "LEAVE";

export type DelegationPersonRef = { id: string; name: string | null };

export type DelegationDTO = {
  id: string;
  delegator: DelegationPersonRef;
  delegate: DelegationPersonRef;
  startDate: string;
  endDate: string;
  /** LEAVE — made when the person's own leave was approved, and follows it. */
  source: DelegationSource;
  sourceRequestId: string | null;
  /** In force today, on the company's calendar. */
  active: boolean;
};

/** Another person's delegate, as an Admin or the owner sees and sets it. */
export type PersonDelegateDTO = {
  delegate: DelegationPersonRef | null;
  delegateLeft: DelegationPersonRef | null;
  lineManagerId: string | null;
  /** The person's own switch; off, the delegate is kept and nothing goes to them. */
  delegatesOnLeave: boolean;
};

export type DelegationsDTO = {
  /** Who decides for the reader while they are on leave: the person they picked, else their manager. */
  delegate: DelegationPersonRef | null;
  /** The picked delegate, when they no longer work here. */
  delegateLeft: DelegationPersonRef | null;
  lineManagerId: string | null;
  given: DelegationDTO[];
  received: DelegationDTO[];
};
