/** How long a leaver's files are kept, and how many people are past it now. */
export type RetentionSettings = { years: number; dueCount: number };

/** A leaver whose files are due for deletion. */
export type DuePerson = {
  userId: string;
  name: string;
  jobName: string | null;
  avatarUrl: string | null;
  lastDay: string;
};

export type DueList = { years: number; people: DuePerson[] };

/** A person the delete refused, with the reason's code; the others were deleted. */
export type RefusedPerson = { userId: string; name: string; code: string | null };

export type DeleteLeaversResult = { deleted: number; refused: RefusedPerson[] };
