/** Whom archiving a leave type touches, before it is done. */
export interface LeaveTypeArchiveImpactDTO {
  people: LeaveTypeArchiveImpactPerson[];
  /** People it touches whom the reader may not see. */
  notShown: number;
  /** Its policies still in force, by name: the archive is refused while there are any. */
  activePolicies: string[];
}

export interface LeaveTypeArchiveImpactPerson {
  userId: string;
  personName: string | null;
  /** Requests still waiting, which archiving cancels. */
  waiting: number;
  /** Approved time off not over yet, which stays. */
  kept: number;
}
