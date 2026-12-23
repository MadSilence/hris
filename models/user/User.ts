/**
 * The hours a person is expected to work: `MONDAY` … `SUNDAY` in week order, the week's minutes, and whether it is the
 * company's own week rather than a schedule of theirs.
 */
export type WorkScheduleSummary = { workingDays: string[]; weeklyMinutes: number; companyDefault: boolean };

export type LoginMethod = "PASSWORD" | "GOOGLE" | "MICROSOFT" | "SSO";

/**
 * A person as the API returns them.
 *
 * **A missing field means "withheld", not "empty".** The server leaves out what this caller may not read on this
 * target, so almost everything is optional and `fieldAccess` says which keys to expect. Only identity is guaranteed.
 */
export type User = {
  id: string;
  companyId: string;
  email?: string;
  firstName: string;
  lastName: string;
  /** An archived one is still held and gives nothing. */
  roles?: { id: string; name: string; archived?: boolean }[];
  status?: string;
  /**
   * The access axis — `DRAFT`, `INVITED`, `ACTIVE` or `BLOCKED`. Profile only: it decides which
   * lifecycle actions the profile offers. Lists never carry drafts at all.
   */
  accountStatus?: string;
  /**
   * Locked after too many failed sign-ins — independent of `accountStatus`, which stays ACTIVE.
   * Only a password reset sent from the profile lifts it. Profile only.
   */
  accountLocked?: boolean;
  loginRestricted?: boolean;
  /** The version the record was read at; an edit sends it back. */
  version?: number;
  /** When the last invitation went out. Profile only. */
  inviteSentAt?: string | null;
  /** The day a scheduled invitation will go out. Profile only. */
  inviteScheduledFor?: string | null;
  isEmailVerified?: boolean;
  /** Made by the example data, or added in a demo: deleted when the company goes live. */
  isSample?: boolean;
  /** A new address waiting for its confirmation link; the person still signs in with `email`. */
  pendingEmail?: string | null;
  jobId?: string | null;
  jobName?: string | null;
  /**
   * Grade of the position the person holds. Read-only everywhere: it is inherited from the job,
   * so there is no write path and no bulk-edit entry for it.
   */
  level?: { id: string; name: string } | null;
  department?: { id: string; name: string } | null;
  teams?: { id: string; name: string }[];
  /** Who leads each of their active teams, themselves left out; sent with the teams. Profile only. */
  teamLeads?: { teamId: string; teamName: string; lead: { id: string; name: string; avatarUrl?: string | null } }[] | null;
  office?: { id: string; name: string } | null;
  legalEntity?: { id: string; name: string } | null;
  calendars?: { id: string; name: string; year: number }[];
  /** `sys:policy`: the time off policies held now. */
  policies?: { id: string; name: string }[];
  /** `sys:two_step` (`models/user/twoStep`). */
  twoStep?: string | null;
  /** The manager as a chip shows them: the photo, resolved by the server, beside the name. */
  manager?: { id: string; name: string; avatarUrl?: string | null } | null;
  hireDate?: string | null;
  employmentType?: string | null;
  probationEnd?: string | null;
  /** Follows the probation end until somebody picks one by hand. Profile only, like the two below. */
  probationStatus?: "IN_PROGRESS" | "EXTENDED" | "PASSED" | "FAILED" | null;
  /** Picked by hand, so the end date no longer moves it. */
  probationByHand?: boolean | null;
  /** While extended: the end date before it was moved later. */
  probationExtendedFrom?: string | null;
  /** The hours expected today, from the person's schedule or the company's week. Profile only. */
  workSchedule?: WorkScheduleSummary | null;
  /** The day the salary in force began; absent for a reader who may not see this person's salary. Profile only. */
  lastSalaryReview?: string | null;
  /** How the person signs in; for the person and whoever may manage their account. Profile only. */
  loginMethods?: LoginMethod[] | null;
  /** `sys:contract_end` — the last day of a fixed-term contract; absent for an open-ended one. */
  contractEnd?: string | null;
  terminationDate?: string | null;
  /** How the leaving is typed: VOLUNTARY / INVOLUNTARY / END_OF_CONTRACT. With the termination date's access. */
  terminationReason?: string | null;
  /** The leaving's reason, in the leaver's manager's words. */
  terminationNote?: string | null;
  rehireEligible?: boolean | null;
  noticeGivenOn?: string | null;
  /** The last day has passed: "No current employment", while the status may still be Active. */
  employmentEnded?: boolean | null;
  /** `sys:date_of_birth` — the whole date, to whoever may see the field. */
  dateOfBirth?: string | null;
  /** `sys:preferred_name` — what the person goes by. Stored and edited; nothing shows it in place of the name yet. */
  preferredName?: string | null;
  /** `sys:pronouns` — SHE / HE / THEY (`models/user/pronouns`); absent = not said, or not for this reader. */
  pronouns?: string | null;
  /** `sys:gender` — WOMAN / MAN (`models/user/gender`); absent when not stated or not for this reader. */
  gender?: string | null;
  lastLoginAt: string;
  avatarUrl: string | null;
  createdAt?: string;
  updatedAt?: string;
  custom: Record<string, unknown>;
  /**
   * Per-field access the server resolved for *this* caller on *this* target. A field the caller may not read is not
   * in it, and its value is not sent.
   */
  fieldAccess?: Record<string, "VIEW" | "EDIT">;
  /**
   * What the caller may do *to this person*, per resource — `{"PEOPLE.TIME_OFF": ["VIEW"], …}`. Only the server can
   * answer this; never derive it here from scope names. Profile only; lists do not carry it.
   */
  capabilities?: Record<string, ("VIEW" | "EDIT" | "MANAGE" | "BLOCK")[]>;
  /** When the person's data was erased: their record is only read from then on. Profile only. */
  erasedAt?: string | null;
}
