import { AttributeType } from "@/models/attribute";

export type OptionDTO = {
  id: string;
  // What a filter on this field matches against.
  value: string;
  // Display text when it differs from `value` — enum-like system fields store a code
  // ("FULL_TIME") but read as "Full-time". Absent for attribute options.
  label?: string | null;
  /** The tag colour the company gave an attribute option. */
  color?: string | null;
};

export type FieldDTO = {
  id: string;
  key: string;
  label: string;
  type: AttributeType;
  isSystem: boolean;
  // Sensitive custom attribute: never auto-granted.
  sensitive?: boolean;
  /** Whether a role may make a person's change of their own wait for approval. */
  mayAsk?: boolean;
  // The calling user's own level on this field — not the configuration of any role.
  level: "NONE" | "READ" | "EDIT";
  // False for locked system fields: their access cannot be restricted (PUT → RF00002).
  configurable?: boolean;
  // Scopes at which the caller can VIEW this field. Filtering/columns need "COMPANY".
  viewScopes?: string[] | null;
  options?: OptionDTO[] | null;
  /** NUMBER only: the decimals it is stored and read with. */
  decScale?: number | null;
  /** NUMBER only: what is written after the number. */
  unit?: string | null;
  /** DATE only: read as a day and a month. */
  dateHideYear?: boolean | null;
  /** OBJECT only: the fields inside the group, as the attribute stores them. */
  objectFields?: string | null;
  // Section the field belongs to: a registry group for system fields ("Account", "Employment",
  // "Organization"), the attribute group's name for custom ones.
  group?: string | null;
  // REFERENCE only — which catalogue supplies the values, and how many a person can hold.
  valueSource?: ReferenceValueSource | null;
  cardinality?: "ONE" | "MANY" | null;
  // Whether the People table can be ordered by this field — the backend's answer (`UserGetService`),
  // so the header and the saved views never keep a copy of their own.
  sortable?: boolean;
};

/**
 * Whether the reader sees the field on everybody: a column or a filter speaks for the whole list. Identity bypasses
 * field access and has no scopes to read.
 */
export const isReadCompanyWide = (field: FieldDTO): boolean =>
  (field.isSystem && field.configurable === false) || (field.viewScopes ?? []).includes("COMPANY");

/**
 * Catalogues a REFERENCE field can point at. These are entities with their own CRUD and their own
 * permissions, not option lists owned by the field.
 */
export type ReferenceValueSource =
  | "offices"
  | "legalEntities"
  | "jobs"
  | "levels"
  | "departments"
  | "teams"
  | "calendars"
  | "roles"
  | "policies"
  | "people";

/** Runtime companion to {@link ReferenceValueSource} — keep both in step. */
export const REFERENCE_VALUE_SOURCES = [
  "offices",
  "legalEntities",
  "jobs",
  "levels",
  "departments",
  "teams",
  "calendars",
  "roles",
  "policies",
  "people",
] as const satisfies readonly ReferenceValueSource[];

export const isReferenceValueSource = (source: string): source is ReferenceValueSource =>
  (REFERENCE_VALUE_SOURCES as readonly string[]).includes(source);

export const isReferenceField = (field: FieldDTO): boolean =>
  field.type === AttributeType.REFERENCE && !!field.valueSource;

export type FilterDTO = {
  field: string;
  op:
    | "eq" | "neq" | "contains" | "starts_with"
    | "in" | "has_any"
    // A department, or a manager: it or anything under it.
    | "in_subtree"
    // Negations.
    | "not_in" | "not_has_any"
    | "before" | "after" | "between"
    // Numeric comparison/range — backend attr:* NUMBER columns (int_value/dec_value).
    | "gt" | "gte" | "lt" | "lte"
    // No value at all, or some value; they take no operand.
    | "is_empty" | "is_not_empty";
  value?: string | null;
  valueTo?: string | null;
  values?: string[] | null;
  /**
   * Negative operators only. By default "is not X" skips people who have no value at all; set this
   * to include them. Silence would otherwise widen the set, which matters most when the same filter
   * defines an access scope.
   */
  includeEmpty?: boolean | null;
};

export type UsersSearchRequest = {
  limit?: number;
  cursor?: string | null;
  q?: string | null;
  sortField?: string | null;
  sortDir?: "asc" | "desc" | null;
  selectedFields?: string[] | null;
  filters?: FilterDTO[] | null;
  /** See {@link DraftVisibility}. Omitted means EXCLUDE. */
  drafts?: DraftVisibility | null;
  /** The *Sample* filter of a demo: omitted or ALL shows everyone. */
  samples?: SampleVisibility | null;
};

/**
 * A demo's *Hide samples*: `EXCLUDE` hides the sample people, `ONLY` shows them alone. The table's
 * rows, its count and an operation over "Select all N matching" all take it, so the three are one set.
 */
export type SampleVisibility = "ALL" | "ONLY" | "EXCLUDE";

/**
 * Where people nobody has started yet stand in a people query: out of every list by default. `ONLY` is the
 * directory's Drafts segment, `INCLUDE` the "assign to" picker. The backend honours anything but `EXCLUDE` only for a
 * caller who may edit people company-wide — a narrower scope cannot reach somebody in no department, team or office.
 * `WORKING`, open to everybody, is the people who work here now: no joiner, no leaver.
 */
export type DraftVisibility = "EXCLUDE" | "INCLUDE" | "ONLY" | "WORKING";

export type UserRoleDTO = {
  id: string;
  name: string;
  /** Held, and giving nothing until the role is restored. */
  archived?: boolean;
}

// Lightweight reference to an org entity — id + name only.
export type RefDTO = {
  id: string;
  name: string;
};

/** A holiday calendar is a place ("Germany"), so there is no year to show beside the name. */
export type CalendarRefDTO = RefDTO;

/**
 * A reference to a person rather than to a thing: it carries a face. Used by the manager column and
 * by PERSON attributes ("Mentor", "Buddy"), both of which render as a user chip.
 */
export type PersonRefDTO = RefDTO & {
  avatarUrl?: string | null;
};

/**
 * A row as the API returns it. **A missing field means "withheld", not "empty"** — column access is all-or-nothing at
 * company scope, so keyset pages stay the same length. Only identity is guaranteed.
 */
export type UsersSearchItemDTO = {
  id: string;
  companyId: string;
  email?: string;
  firstName: string;
  lastName: string;
  /** Absent or null: the reader may not see them. */
  roles?: UserRoleDTO[] | null;
  /** Whether the reader manages this person; a list says it, a profile has `capabilities`. */
  mayManage?: boolean | null;
  status?: string;
  isEmailVerified?: boolean;
  /** Made by the example data, or added in a demo: deleted when the company goes live. */
  isSample?: boolean;
  // The current job; null when none is assigned.
  jobId?: string | null;
  jobName?: string | null;
  // Grade of that job. Derived, not stored on the person — a column and a filter, never a write.
  level?: RefDTO | null;
  // Resolved by the backend; null when the user has no avatar (fall back to initials).
  avatarUrl?: string | null;
  // Role-assignment metadata — only populated by GET /roles/{id}/users.
  assignedAt?: string | null;
  assignedByName?: string | null;
  /** The last day of a role given for a while. */
  assignedUntil?: string | null;
  // Org references: department/office/legalEntity are single-or-null, teams/calendars arrays. null → not assigned.
  department?: RefDTO | null;
  teams?: RefDTO[];
  office?: RefDTO | null;
  legalEntity?: RefDTO | null;
  calendars?: CalendarRefDTO[];
  /** `sys:policy`: the time off policies held now. Absent when the reader may not see the field. */
  policies?: RefDTO[];
  /** `sys:two_step`: ON / ON_REQUIRED / OFF / OFF_REQUIRED (`models/user/twoStep`). Absent when the reader may not see it. */
  twoStep?: string | null;
  manager?: PersonRefDTO | null;
  // Employment lifecycle columns on `users`.
  hireDate?: string | null;
  employmentType?: string | null;
  probationEnd?: string | null;
  /** `sys:contract_end` — the last day of a fixed-term contract; absent for an open-ended one. */
  contractEnd?: string | null;
  terminationDate?: string | null;
  /** `sys:date_of_birth` — HR-only. */
  dateOfBirth?: string | null;
  /** `sys:preferred_name`. */
  preferredName?: string | null;
  /** `sys:pronouns` — SHE / HE / THEY. */
  pronouns?: string | null;
  /** `sys:gender` — WOMAN / MAN (`models/user/gender`); absent when not stated or not for this reader. */
  gender?: string | null;
  lastLoginAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  custom?: Record<string, unknown>;
  /** The access axis — DRAFT / INVITED / ACTIVE / BLOCKED. See `models/user/status.ts`. */
  accountStatus?: string | null;
  /** When the last invitation went out; what separates INVITED from a draft. */
  inviteSentAt?: string | null;
};

export type UsersSearchResponseDTO = {
  items: UsersSearchItemDTO[];
  nextCursor?: string | null;
};

/** The reader may write the field on this person, at once or once somebody approves it. */
export const mayWrite = (access: string | undefined): boolean => access === "EDIT" || access === "ASK";
