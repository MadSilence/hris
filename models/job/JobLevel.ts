/** A step of the company's one ladder. */
export type JobLevel = {
  id: string;
  name: string;
  /** Its place on the ladder, lowest first; absent on the trimmed projection nested in a Job. */
  sortOrder?: number;

  /** Counters are filled on the ladder's read. */
  assignedJobsCount?: number;
  assignedUsersCount?: number;
};
