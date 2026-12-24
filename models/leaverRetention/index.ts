/** How long a leaver's files are kept, and how many people are past it now. */
export type RetentionSettings = { years: number; dueCount: number; version: string };

/** A leaver whose files are due for erasure. */
export type DuePerson = {
  userId: string;
  name: string;
  jobName: string | null;
  avatarUrl: string | null;
  lastDay: string;
  /** Kept longer than the company's years: the day they are due again. */
  keptUntil: string | null;
};

/** `kept` are past the years too, and wait for the day they were kept until. */
export type DueList = { years: number; people: DuePerson[]; kept: DuePerson[] };

/** A person the erase refused, with the reason's code; the others were erased. */
export type RefusedPerson = { userId: string; name: string; code: string | null };

export type EraseLeaversResult = { erased: number; refused: RefusedPerson[] };
