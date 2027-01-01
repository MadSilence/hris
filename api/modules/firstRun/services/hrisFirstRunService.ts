import { cookies } from "next/headers";
import { decodeJwt } from "jose";
import { personalSignInService } from "@/api/modules/identity/services";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type {
  WelcomeDTO,
  CompanySetupDTO,
  CompanySetupSubmitRequest,
  SetupCountryDTO,
} from "@/api/modules/firstRun/dto";
import { hrisUserSettingsService } from "@/api/modules/userSettings/services";
import { ACCESS_COOKIE } from "@/config/security/sessionCookieNames";

/** Whether this session still owes the product an answer, and which one. */
export type FirstRunState = {
  /** The owner has not said what this company should start with. */
  setupNeeded: boolean;
  /** This person has never been shown the welcome — and it is them, not somebody acting as them. */
  welcomeNeeded: boolean;
  /** They replaced a forgotten password, and this login has not offered to connect Google or Microsoft yet. */
  connectOfferNeeded: boolean;
  /** The session is an impersonation: the actor is looking through somebody else's eyes. */
  impersonating: boolean;
};

/**
 * Whether the session cookie is an impersonation (the `imp` claim). Not a security check — `decodeJwt` verifies
 * nothing; it only keeps an actor out of what belongs to the person alone: their welcome, their signature.
 */
export const isImpersonatingSession = async (): Promise<boolean> => {
  try {
    const token = (await cookies()).get(ACCESS_COOKIE)?.value;
    return token ? Boolean((decodeJwt(token) as { imp?: boolean }).imp) : false;
  } catch {
    return false;
  }
};

export class HrisFirstRunService {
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

  /**
   * Where does this person belong right now? Both reads go out together, and **neither may keep anybody out**: if
   * either fails, nothing is owed — a backend hiccup must not strand somebody on a setup screen. A redirect, not a
   * security check.
   */
  public async getFirstRunState(): Promise<FirstRunState> {
    const [setup, settings] = await Promise.allSettled([
      this.getCompanySetup(),
      hrisUserSettingsService.getUserSettings(),
    ]);
    const impersonating = await isImpersonatingSession();
    const connectOfferNeeded =
      !impersonating && settings.status === "fulfilled" && Boolean(settings.value.connectOfferWaiting) &&
      (await personalSignInService.connectOffer().then((offer) => offer.due, () => false));

    return {
      setupNeeded: setup.status === "fulfilled" && setup.value.status !== "COMPLETED",
      welcomeNeeded:
        !impersonating && settings.status === "fulfilled" && settings.value.welcomeCompletedAt === null,
      connectOfferNeeded,
      impersonating,
    };
  }
}

export const hrisFirstRunService = new HrisFirstRunService();
