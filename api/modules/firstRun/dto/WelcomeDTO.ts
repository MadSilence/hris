import type { FieldDTO } from "@/models/user/fields";

/**
 * What the welcome has to ask this person, and what it already knows. `fields` — what the backend lets them fill in
 * about themselves — may be empty (with the shipped roles an employee edits none); the first step is then the photo
 * alone.
 */
export type WelcomeDTO = {
  fields: FieldDTO[];
  /** Already-stored values, keyed by field id, so what HR typed shows up filled. */
  values: Record<string, unknown>;
  firstName: string | null;
  preferredName?: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  /** For the card; null when there is none, or the person may not see their own. */
  jobName: string | null;
  department: string | null;
  completed: boolean;
};
