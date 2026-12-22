export type JobLevelDTO = {
  id: string;
  name: string;
  sortOrder?: number;

  /** How many positions sit on this grade, and how many people hold one of them. */
  assignedJobsCount?: number;
  assignedUsersCount?: number;

  /** Sent back by the rename form; the backend refuses a save over a newer row (E00409). */
  version?: number;
};
