import type { DraftVisibility, FilterDTO } from "@/models/user/fields";

// Reusable audience definition. filters use the same DSL as POST /users/search;
// empty filters = every active user. excludeUserIds is subtracted after the filter resolves.
export type Segment = {
  filters: FilterDTO[];
  excludeUserIds: string[];
  /** A segment resolves to active people only unless this is set. */
  includeInactive?: boolean;
  /**
   * Whether people nobody has started yet are in scope; omitted means not. The "assign to" picker sets it, so a person
   * can be given their department, role and calendar before their first day. Preview and apply send the same segment
   * on purpose: a preview must count exactly whom the apply reaches.
   */
  drafts?: DraftVisibility;
};

export type UserRoleRefDTO = {
  id: string;
  name: string;
};

// Identity projection returned by the resolver, plus `extras` requested via `include` (keyed like filters):
//   "roles"       -> UserRoleRefDTO[]
//   "attr:<uuid>" -> string | string[] (only when the caller can view the attribute)
// Only what was requested and permitted comes back — no other field values leak.
export type UserRefDTO = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  /** What the person goes by in place of the first name; the name shown is `displayName`. */
  preferredName?: string | null;
  /** Null when the reader may not see `sys:email` — the server masks it like every list of people. */
  email: string | null;
  avatarUrl?: string | null;
  status?: string | null;
  extras?: Record<string, unknown> | null;
};

export const rolesOf = (u: UserRefDTO): UserRoleRefDTO[] =>
  (u.extras?.roles as UserRoleRefDTO[] | undefined) ?? [];

// POST /segments/resolve
export type SegmentResolveResponse = {
  summary: { total: number };
  items: UserRefDTO[];
  nextCursor?: string | null;
};

export const emptySegment = (): Segment => ({ filters: [], excludeUserIds: [] });
