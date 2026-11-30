import { hrisApiMfaClient } from "@/api/modules/mfa/clients";
import type { SecuritySettingsUpdate, StepUpRequest } from "@/api/modules/mfa/dto";

export class HrisMfaService {
  public status() {
    return hrisApiMfaClient.status();
  }

  public startEnrolment(password: string) {
    return hrisApiMfaClient.startEnrolment(password);
  }

  public confirmEnrolment(code: string, signOutOthers: boolean) {
    return hrisApiMfaClient.confirmEnrolment(code, signOutOthers);
  }

  public startReplacement() {
    return hrisApiMfaClient.startReplacement();
  }

  public confirmReplacement(code: string) {
    return hrisApiMfaClient.confirmReplacement(code);
  }

  public regenerateBackupCodes() {
    return hrisApiMfaClient.regenerateBackupCodes();
  }

  public disable(code?: string, backupCode?: string) {
    return hrisApiMfaClient.disable(code, backupCode);
  }

  public forgetDevice(id: string) {
    return hrisApiMfaClient.forgetDevice(id);
  }

  public forgetAllDevices() {
    return hrisApiMfaClient.forgetAllDevices();
  }

  public stepUp(body: StepUpRequest) {
    return hrisApiMfaClient.stepUp(body);
  }

  public stepUpEmailCode(browserToken: string) {
    return hrisApiMfaClient.stepUpEmailCode(browserToken);
  }

  public stepUpEmailCodeVerify(code: string, browserToken: string) {
    return hrisApiMfaClient.stepUpEmailCodeVerify(code, browserToken);
  }

  public resetUser(
    userId: string,
    verifiedOutOfBand: boolean,
    proof?: { password?: string; code?: string; backupCode?: string; emailCode?: string; browserToken?: string },
  ) {
    return hrisApiMfaClient.resetUser(userId, verifiedOutOfBand, proof);
  }

  public securitySettings() {
    return hrisApiMfaClient.securitySettings();
  }

  public securityCoverage(params: { q?: string | null; cursor?: string | null; limit?: number }) {
    return hrisApiMfaClient.securityCoverage(params);
  }

  public updateSecuritySettings(body: SecuritySettingsUpdate) {
    return hrisApiMfaClient.updateSecuritySettings(body);
  }
}

export const hrisMfaService = new HrisMfaService();
