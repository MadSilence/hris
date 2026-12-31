import type { DraftVisibility, FilterDTO } from "@/models/user/fields";

/**
 * A segment's conditions as a tree (hris-api `SegmentCondition`): `ALL` / `ANY` over `MATCH` leaves, at most one group
 * inside the top one.
 */
export type SegmentCondition = {
  kind: "ALL" | "ANY" | "MATCH";
  children?: SegmentCondition[];
  filter?: FilterDTO;
};

// Reusable audience definition. filters use the same DSL as POST /users/search;
// empty filters = every active user. excludeUserIds is subtracted after the filter resolves.
export type Segment = {
  filters: FilterDTO[];
  /**
   * Conditions with "or" or a nested group, which must hold beside `filters`. Only the automations condition builder
   * writes one; a reader on the server that evaluates only the flat list refuses a segment that has it.
   */
  group?: SegmentCondition | null;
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
//   "job" | "office" | "legalEntity" | "department" -> { id, name }; "team" | "calendar" -> a list of them
//   "hireDate"    -> string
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

const leavesOf = (c: SegmentCondition | null | undefined): FilterDTO[] => {
  if (!c) return [];
  if (c.kind === "MATCH") return c.filter ? [c.filter] : [];
  return (c.children ?? []).flatMap(leavesOf);
};

/** Every filter of a segment, those inside its group too. */
export const segmentFilters = (segment: Segment | null | undefined): FilterDTO[] =>
  segment ? [...(segment.filters ?? []), ...leavesOf(segment.group)] : [];

/** Whether a segment says anything about who — an empty one is everybody. */
export const hasConditions = (segment: Segment | null | undefined): boolean => segmentFilters(segment).length > 0;

/** The segment with no conditions left, keeping who was excluded by hand and the rest. */
export const withoutConditions = (segment: Segment | null | undefined): Segment => {
  const { group: _group, ...rest } = segment ?? emptySegment();
  return { ...rest, filters: [] };
};
