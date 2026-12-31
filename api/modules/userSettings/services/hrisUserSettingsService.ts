import { hrisApiUserSettingsClient } from "@/api/modules/userSettings/clients";
import type { UpdateUserSettingsRequest, UserSettingsDTO } from "@/api/modules/userSettings/dto";

/** One person's own preferences: every page reads them, the welcome and My Preferences change them. */
export class HrisUserSettingsService {
  public async getUserSettings(): Promise<UserSettingsDTO> {
    return hrisApiUserSettingsClient.getUserSettings();
  }

  public async updateUserSettings(body: UpdateUserSettingsRequest): Promise<UserSettingsDTO> {
    return hrisApiUserSettingsClient.updateUserSettings(body);
  }

  /** One id at a time, so two tabs closing different hints cannot undo each other. */
  public async dismissHint(hintId: string): Promise<UserSettingsDTO> {
    return hrisApiUserSettingsClient.dismissHint(hintId);
  }

  public async reportOpened(report: string): Promise<UserSettingsDTO> {
    return hrisApiUserSettingsClient.reportOpened(report);
  }
}

export const hrisUserSettingsService = new HrisUserSettingsService();
