import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type {
  BackupCodesDTO,
  EnrolmentStartDTO,
  MfaStatusDTO,
  SecuritySettingsDTO,
  SecuritySettingsUpdate,
  TwoStepCoveragePageDTO,
} from "@/api/modules/mfa/dto";

/** `/auth/mfa`, `/users/{id}/mfa/reset` and `/company/security-settings`. */
export class HrisApiMfaClient {
  public async status(): Promise<MfaStatusDTO> {
    return hrisApiClient.get<MfaStatusDTO>("/auth/mfa");
  }

  public async startEnrolment(): Promise<EnrolmentStartDTO> {
    return hrisApiClient.post<EnrolmentStartDTO>("/auth/mfa/enrolment/start");
  }

  public async confirmEnrolment(code: string, signOutOthers: boolean): Promise<BackupCodesDTO> {
    return hrisApiClient.post<BackupCodesDTO>("/auth/mfa/enrolment/confirm", { code, signOutOthers });
  }

  /** "Set up again": a new phone beside the working one. */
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

  /** `verifiedOutOfBand` must be true. */
  public async resetUser(userId: string, verifiedOutOfBand: boolean): Promise<void> {
    await hrisApiClient.post<void>(`/users/${userId}/mfa/reset`, { verifiedOutOfBand });
  }

  public async securitySettings(): Promise<SecuritySettingsDTO> {
    return hrisApiClient.get<SecuritySettingsDTO>("/company/security-settings");
  }

  /** Who the two-step requirement covers, and whether each has a factor; a roster page, by first name. */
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
