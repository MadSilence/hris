import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type {
  BackupCodesDTO,
  EnrolmentStartDTO,
  MfaStatusDTO,
  SecuritySettingsDTO,
  SecuritySettingsUpdate,
  StepUpRequest,
  TwoStepCoveragePageDTO,
} from "@/api/modules/mfa/dto";

/** `/auth/mfa`, `/auth/step-up`, `/users/{id}/mfa/reset` and `/company/security-settings`. */
export class HrisApiMfaClient {
  public async status(): Promise<MfaStatusDTO> {
    return hrisApiClient.get<MfaStatusDTO>("/auth/mfa");
  }

  public async startEnrolment(password: string): Promise<EnrolmentStartDTO> {
    return hrisApiClient.post<EnrolmentStartDTO>("/auth/mfa/enrolment/start", { password });
  }

  public async confirmEnrolment(code: string, signOutOthers: boolean): Promise<BackupCodesDTO> {
    return hrisApiClient.post<BackupCodesDTO>("/auth/mfa/enrolment/confirm", { code, signOutOthers });
  }

  /** "Set up again" (sign-in-second-step D3): a new phone beside the working one; needs a fresh step-up. */
  public async startReplacement(): Promise<EnrolmentStartDTO> {
    return hrisApiClient.post<EnrolmentStartDTO>("/auth/mfa/replacement/start");
  }

  public async confirmReplacement(code: string): Promise<BackupCodesDTO> {
    return hrisApiClient.post<BackupCodesDTO>("/auth/mfa/replacement/confirm", { code, signOutOthers: false });
  }

  public async regenerateBackupCodes(): Promise<BackupCodesDTO> {
    return hrisApiClient.post<BackupCodesDTO>("/auth/mfa/backup-codes/regenerate");
  }

  public async disable(code?: string, backupCode?: string): Promise<void> {
    await hrisApiClient.post<void>("/auth/mfa/disable", { code, backupCode });
  }

  public async forgetDevice(id: string): Promise<void> {
    await hrisApiClient.delete<void>(`/auth/mfa/trusted-devices/${id}`);
  }

  public async forgetAllDevices(): Promise<void> {
    await hrisApiClient.post<void>("/auth/mfa/trusted-devices/delete-all");
  }

  public async stepUp(body: StepUpRequest): Promise<void> {
    await hrisApiClient.post<void>("/auth/step-up", { ...body });
  }

  /** "Confirm it is you" by email, for somebody with no password and no factor; `browserToken` is `__Host-code`. */
  public async stepUpEmailCode(browserToken: string): Promise<void> {
    await hrisApiClient.post<void>("/auth/step-up/email-code", { browserToken });
  }

  public async stepUpEmailCodeVerify(code: string, browserToken: string): Promise<void> {
    await hrisApiClient.post<void>("/auth/step-up/email-code/verify", { code, browserToken });
  }

  /**
   * One window (AQ-06): the admin's own proof may ride on the reset — `password` (no factor), `code` / `backupCode`
   * (a factor), or `emailCode` with the `__Host-code` browser token (signs in by code). Without it a fresh step-up is
   * needed. `verifiedOutOfBand` must be true.
   */
  public async resetUser(
    userId: string,
    verifiedOutOfBand: boolean,
    proof?: { password?: string; code?: string; backupCode?: string; emailCode?: string; browserToken?: string },
  ): Promise<void> {
    await hrisApiClient.post<void>(`/users/${userId}/mfa/reset`, { verifiedOutOfBand, ...(proof ?? {}) });
  }

  public async securitySettings(): Promise<SecuritySettingsDTO> {
    return hrisApiClient.get<SecuritySettingsDTO>("/company/security-settings");
  }

  /** Who the two-step requirement covers, and whether each has a factor (B3); a roster page, by first name. */
  public async securityCoverage(params: { q?: string | null; cursor?: string | null; limit?: number }): Promise<TwoStepCoveragePageDTO> {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (params.cursor) search.set("cursor", params.cursor);
    if (params.limit != null) search.set("limit", String(params.limit));
    const query = search.toString();
    const page = await hrisApiClient.get<TwoStepCoveragePageDTO>(
      `/company/security-settings/coverage${query ? `?${query}` : ""}`,
    );
    return { ...page, items: page.items.map((item) => ({ ...item, avatarUrl: resolveBackendAssetUrl(item.avatarUrl) })) };
  }

  public async updateSecuritySettings(body: SecuritySettingsUpdate): Promise<SecuritySettingsDTO> {
    return hrisApiClient.patch<SecuritySettingsDTO>("/company/security-settings", body);
  }
}

export const hrisApiMfaClient = new HrisApiMfaClient();
