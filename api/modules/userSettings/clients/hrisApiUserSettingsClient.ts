import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { UpdateUserSettingsRequest, UserSettingsDTO } from "@/api/modules/userSettings/dto";

export class HrisApiUserSettingsClient {
  public async getUserSettings(): Promise<UserSettingsDTO> {
    return hrisApiClient.get<UserSettingsDTO>("/me/settings");
  }

  public async updateUserSettings(body: UpdateUserSettingsRequest): Promise<UserSettingsDTO> {
    return hrisApiClient.put<UserSettingsDTO, UpdateUserSettingsRequest>("/me/settings", body);
  }

  /** Adds one hint to the closed ones; closing it again is no change. */
  public async dismissHint(hintId: string): Promise<UserSettingsDTO> {
    return hrisApiClient.post<UserSettingsDTO>(`/me/settings/dismissed-hints/${encodeURIComponent(hintId)}`);
  }

  /** Counts one opening of a report: a ready one's key or a saved one's id. */
  public async reportOpened(report: string): Promise<UserSettingsDTO> {
    return hrisApiClient.post<UserSettingsDTO>(`/me/settings/report-opens/${encodeURIComponent(report)}`);
  }
}

export const hrisApiUserSettingsClient = new HrisApiUserSettingsClient();
