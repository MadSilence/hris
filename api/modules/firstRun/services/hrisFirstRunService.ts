import { cookies } from "next/headers";
import { decodeJwt } from "jose";
import { personalSignInService } from "@/api/modules/identity/services";
import { hrisApiFirstRunClient } from "@/api/modules/firstRun/clients";
import type {
  WelcomeDTO,
  CompanySetupDTO,
  CompanySetupSubmitRequest,
  SetupCountryDTO,
  UpdateUserSettingsRequest,
  UserSettingsDTO,
} from "@/api/modules/firstRun/dto";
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
    return hrisApiFirstRunClient.getCompanySetup();
  }

  public async getSetupCountries(): Promise<SetupCountryDTO[]> {
    return hrisApiFirstRunClient.getSetupCountries();
  }

  public async submitCompanySetup(body: CompanySetupSubmitRequest): Promise<CompanySetupDTO> {
    return hrisApiFirstRunClient.submitCompanySetup(body);
  }

  public async getWelcome(): Promise<WelcomeDTO> {
    return hrisApiFirstRunClient.getWelcome();
  }

  public async getUserSettings(): Promise<UserSettingsDTO> {
    return hrisApiFirstRunClient.getUserSettings();
  }

  public async updateUserSettings(body: UpdateUserSettingsRequest): Promise<UserSettingsDTO> {
    return hrisApiFirstRunClient.updateUserSettings(body);
  }

  /** One id at a time, so two tabs closing different hints cannot undo each other. */
  public async dismissHint(hintId: string): Promise<UserSettingsDTO> {
    return hrisApiFirstRunClient.dismissHint(hintId);
  }

  public async reportOpened(report: string): Promise<UserSettingsDTO> {
    return hrisApiFirstRunClient.reportOpened(report);
  }

  public async restoreHint(hintId: string): Promise<UserSettingsDTO> {
    return hrisApiFirstRunClient.restoreHint(hintId);
  }

  public async resolveAvatarUploadToken(token: string): Promise<{ firstName: string | null; lastName: string | null }> {
    return hrisApiFirstRunClient.resolveAvatarUploadToken(token);
  }

  public async uploadAvatarByToken(form: FormData): Promise<{ id: string }> {
    return hrisApiFirstRunClient.uploadAvatarByToken(form);
  }

  public async skipFinishProfile(): Promise<void> {
    return hrisApiFirstRunClient.skipFinishProfile();
  }

  public async completeWelcome(): Promise<void> {
    return hrisApiFirstRunClient.completeWelcome();
  }

  /**
   * Where does this person belong right now? Both reads go out together, and **neither may keep anybody out**: if
   * either fails, nothing is owed — a backend hiccup must not strand somebody on a setup screen. A redirect, not a
   * security check.
   */
  public async getFirstRunState(): Promise<FirstRunState> {
    const [setup, settings] = await Promise.allSettled([
      hrisApiFirstRunClient.getCompanySetup(),
      hrisApiFirstRunClient.getUserSettings(),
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
