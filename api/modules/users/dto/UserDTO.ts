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
  office?: { id: string; name: string } | null;
  legalEntity?: { id: string; name: string } | null;
  calendars?: { id: string; name: string; year: number }[];
  manager?: { id: string; name: string; avatarUrl?: string | null } | null;
  hireDate?: string | null;
  employmentType?: string | null;
  probationEnd?: string | null;
  /** `sys:contract_end` — the last day of a fixed-term contract; absent for an open-ended one. */
  contractEnd?: string | null;
  terminationDate?: string | null;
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
  fieldAccess?: Record<string, "VIEW" | "EDIT" | "MASKED">;
  /**
   * What the caller may do to *this* person, per resource. Profile only. Must be mapped through: the tabs and their
   * gate read nothing else.
   */
  capabilities?: Record<string, ("VIEW" | "EDIT" | "MANAGE" | "BLOCK")[]>;
  /**
   * A termination recorded in confidence and not announced yet. Sent only to those who may terminate the person;
   * for everybody else it is absent, as if nothing were recorded. Profile only.
   */
  confidentialTermination?: ConfidentialTerminationDTO | null;
}

export type ConfidentialTerminationDTO = {
  lastWorkingDay: string;
  /** The day its effects land — and with them the announcement, at the latest. */
  effectiveOn: string;
  recordedBy?: { id: string; name: string } | null;
  /** Sign-in was ended when it was recorded (a walk-out). */
  accessEnded?: boolean | null;
};
