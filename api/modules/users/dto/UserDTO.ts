import type { LoginMethod, WorkScheduleSummary } from "@/models/user/User";

export type UserDTO = {
  id: string;
  companyId: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: { id: string; name: string }[];
  status: string;
  accountStatus?: string;
  /** Locked after too many failed sign-ins. Only a password reset sent from the profile lifts it. */
  accountLocked?: boolean;
  loginRestricted?: boolean;
  /** Sent back by an edit so a save based on a stale read is refused (E00409). */
  version?: number;
  inviteSentAt?: string | null;
  inviteScheduledFor?: string | null;
  isEmailVerified: boolean;
  /** Made by the example data, or added in a demo: deleted when the company goes live. */
  isSample?: boolean;
  /** A new address waiting for its confirmation link; the login is still `email`. Profile only. */
  pendingEmail?: string | null;
  jobId?: string | null;
  jobName?: string | null;
  /** Grade of the held position — derived by the backend, never written from here. */
  level?: { id: string; name: string } | null;
  department?: { id: string; name: string } | null;
  teams?: { id: string; name: string }[];
  /** Who leads each of their active teams, themselves left out; sent with the teams. Profile only. */
  teamLeads?: { teamId: string; teamName: string; lead: { id: string; name: string; avatarUrl?: string | null } }[] | null;
  office?: { id: string; name: string } | null;
  legalEntity?: { id: string; name: string } | null;
  calendars?: { id: string; name: string; year: number }[];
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
  /** `sys:date_of_birth` — HR-only; absent when the reader may not see it. */
  dateOfBirth?: string | null;
  /** `sys:preferred_name` — what the person goes by; where it replaces the first name is up to the screen. */
  preferredName?: string | null;
  /** `sys:pronouns` — SHE / HE / THEY (`models/user/pronouns`); absent when not said or not for this reader. */
  pronouns?: string | null;
  /** `sys:gender` — WOMAN / MAN (`models/user/gender`); absent when not stated or not for this reader. */
  gender?: string | null;
  lastLoginAt: string;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
  custom: Record<string, unknown>;
  fieldAccess?: Record<string, "VIEW" | "EDIT">;
  /**
   * What the caller may do to *this* person, per resource. Profile only. Must be mapped through: the tabs and their
   * gate read nothing else.
   */
  capabilities?: Record<string, ("VIEW" | "EDIT" | "MANAGE" | "BLOCK")[]>;
  /** When the person's data was erased: their record is only read from then on. Profile only. */
  erasedAt?: string | null;
}
