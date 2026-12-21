import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";

/** One Google or Microsoft account a person connected. */
export type ConnectedAccountDTO = {
  provider: "GOOGLE" | "MICROSOFT";
  email: string | null;
  connectedAt: string;
  lastUsedAt: string | null;
};

/**
 * A person's ways in, for *My Preferences*: the password, the connected accounts, which providers this company offers,
 * and whether the password may be removed now — the last way in never may.
 */
export type SignInOverviewDTO = {
  hasPassword: boolean;
  accounts: ConnectedAccountDTO[];
  offered: ("GOOGLE" | "MICROSOFT")[];
  passwordRemovable: boolean;
};

/** `/me/sign-in` — Java decides what may go; every change there asks for step-up first. */
class PersonalSignInService {
  public async overview(): Promise<SignInOverviewDTO> {
    return hrisApiClient.get<SignInOverviewDTO>("/me/sign-in");
  }

  public async setPassword(password: string): Promise<void> {
    await hrisApiClient.post<void>("/me/sign-in/password", { password });
  }

  public async removePassword(currentPassword: string): Promise<void> {
    await hrisApiClient.post<void>("/me/sign-in/password/remove", { currentPassword });
  }

  public async disconnect(provider: "GOOGLE" | "MICROSOFT"): Promise<void> {
    await hrisApiClient.delete<void>(`/me/sign-in/accounts/${provider}`);
  }
}

export const personalSignInService = new PersonalSignInService();
