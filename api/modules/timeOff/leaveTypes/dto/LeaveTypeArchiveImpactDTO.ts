/** Whom archiving a leave type touches, before it is done. */
export interface LeaveTypeArchiveImpactDTO {
  people: LeaveTypeArchiveImpactPerson[];
  /** People it touches whom the reader may not see. */
  notShown: number;
  /** Its policies still in force, by name: the archive is refused while there are any. */
  activePolicies: string[];
  /** Who would hold two policies of one category once these move to the one asked about. */
  twoPolicies: { userId: string; personName: string | null; policies: string[] }[];
  /** More of them, whom the reader may not see. */
  twoNotShown: number;
}

export interface LeaveTypeArchiveImpactPerson {
  userId: string;
  personName: string | null;
  /** Requests still waiting, which archiving cancels. */
  waiting: number;
  /** Approved time off not over yet, which stays. */
  kept: number;
}
