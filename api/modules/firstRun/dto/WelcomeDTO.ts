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
  lastName: string | null;
  avatarUrl: string | null;
  completed: boolean;
  /**
   * Something is still worth doing — no photo, or a field of their own left blank. Separate from `completed`: skipping
   * is an answer and the gate never fires again, but the user menu still offers a way back.
   */
  outstanding: boolean;
};
