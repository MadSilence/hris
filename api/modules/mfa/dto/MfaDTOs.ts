/** Two-step sign-in, as the signed-in person sees it — `GET /auth/mfa`. */
export type TrustedDeviceDTO = {
  id: string;
  label: string | null;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string;
};

export type MfaStatusDTO = {
  enrolled: boolean;
  /** The company requires it of this person: it cannot be switched off. */
  required: boolean;
  backupCodesLeft: number;
  /** "Remember this device" is offered: the company allows it and the person is not a System owner. */
  rememberAllowed: boolean;
  trustedDevices: TrustedDeviceDTO[];
};

export type EnrolmentStartDTO = { otpauthUri: string; secret: string };

export type BackupCodesDTO = { backupCodes: string[] };

export type MfaRequirement = "NOBODY" | "PRIVILEGED" | "EVERYONE";

/** Settings → Security. */
export type SecuritySettingsDTO = {
  mfaRequired: MfaRequirement;
  mfaRememberDays: number;
  sessionIdleMinutes: number;
  /** How many people the PRIVILEGED level covers. */
  privilegedCount: number;
  /** Of those the current setting requires, how many have no factor yet. */
  requiredWithoutFactor: number;
  privilegedWithoutFactor: number;
  everyoneCount: number;
  everyoneWithoutFactor: number;
  version: string;
};

export type SecuritySettingsUpdate = Partial<Pick<SecuritySettingsDTO, "mfaRequired" | "mfaRememberDays" | "sessionIdleMinutes" | "version">>;

/**
 * `sys:two_step` — a person's two-step login: a factor in use or not, and whether the company's
 * requirement covers them. The People table's column and filter, and the list on Settings → Login & SSO.
 */
export type TwoStepState = "ON" | "ON_REQUIRED" | "OFF" | "OFF_REQUIRED";

/** One person the requirement covers — `GET /company/security-settings/coverage`. */
export type TwoStepCoveredPersonDTO = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  preferredName?: string | null;
  email: string;
  avatarUrl?: string | null;
  jobName?: string | null;
  status: string;
  /** `ON_REQUIRED` (has a factor) or `OFF_REQUIRED` (not set up yet). */
  twoStep: TwoStepState;
};

export type TwoStepCoveragePageDTO = {
  items: TwoStepCoveredPersonDTO[];
  nextCursor?: string | null;
  /** Everybody the requirement covers. */
  total: number;
  /** The reader sees only the people their access covers. */
  limited?: boolean;
};
