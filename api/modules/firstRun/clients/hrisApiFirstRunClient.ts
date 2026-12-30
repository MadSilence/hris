import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type {
  WelcomeDTO,
  CompanySetupDTO,
  CompanySetupSubmitRequest,
  SetupCountryDTO,
  UpdateUserSettingsRequest,
  UserSettingsDTO,
} from "@/api/modules/firstRun/dto";

/**
 * The two reads the app shell makes before it renders anything, and the writes behind them — one client because the
 * gate asks both together: is this session's first run over?
 */
export class HrisApiFirstRunClient {
  public async getCompanySetup(): Promise<CompanySetupDTO> {
    return hrisApiClient.get<CompanySetupDTO>("/company-setup");
  }

  public async getSetupCountries(): Promise<SetupCountryDTO[]> {
    return hrisApiClient.get<SetupCountryDTO[]>("/company-setup/countries");
  }

  public async submitCompanySetup(body: CompanySetupSubmitRequest): Promise<CompanySetupDTO> {
    return hrisApiClient.post<CompanySetupDTO>("/company-setup", { ...body });
  }

  /**
   * The welcome, with the photo's address as a page writes it: the backend answers `/uploads/<key>`, which every
   * company host serves itself.
   */
  public async getWelcome(): Promise<WelcomeDTO> {
    const dto = await hrisApiClient.get<WelcomeDTO>("/me/welcome");
    return { ...dto, avatarUrl: resolveBackendAssetUrl(dto.avatarUrl) };
  }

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

  /** Takes one hint out of the closed ones, so it shows again. */
  public async restoreHint(hintId: string): Promise<UserSettingsDTO> {
    return hrisApiClient.delete<UserSettingsDTO>(`/me/settings/dismissed-hints/${encodeURIComponent(hintId)}`);
  }

  /** Who a QR upload link belongs to. Peeked, never spent: opening the page is not using it. */
  public async resolveAvatarUploadToken(token: string): Promise<{ firstName: string | null; lastName: string | null }> {
    return hrisApiClient.post<{ firstName: string | null; lastName: string | null }>(
      "/public/avatar/view",
      { token },
    );
  }

  public async uploadAvatarByToken(form: FormData): Promise<{ id: string }> {
    return hrisApiClient.postForm<{ id: string }>("/public/avatar/upload", form);
  }

  public async skipFinishProfile(): Promise<void> {
    await hrisApiClient.post<void>("/me/finish-profile/skip", {});
  }

  public async completeWelcome(): Promise<void> {
    await hrisApiClient.post<void>("/me/welcome/complete", {});
  }
}

export const hrisApiFirstRunClient = new HrisApiFirstRunClient();
