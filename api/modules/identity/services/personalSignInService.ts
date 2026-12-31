import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { SharedProvider } from "@/models/identity";

/** One Google or Microsoft account a person connected. */
export type ConnectedAccountDTO = {
  provider: SharedProvider;
  email: string | null;
  connectedAt: string;
  lastUsedAt: string | null;
};

/**
 * A person's ways in, for *My Preferences*: the password, the connected accounts, which providers log in here
 * (`offered`) and which of them to suggest (`shown`: the company's own one, or both when nobody can say), and whether the password may be removed now — the last way in never may.
 */
export type SignInOverviewDTO = {
  hasPassword: boolean;
  accounts: ConnectedAccountDTO[];
  offered: SharedProvider[];
  shown: SharedProvider[];
  passwordRemovable: boolean;
};

/** "Log in faster next time": whether this login has yet to see it, and what it offers — empty when nothing. */
export type ConnectOfferDTO = { due: boolean; providers: SharedProvider[] };

/** `/me/sign-in` — Java decides what may go. */
class PersonalSignInService {
  public async overview(): Promise<SignInOverviewDTO> {
    return hrisApiClient.get<SignInOverviewDTO>("/me/sign-in");
  }

  public async connectOffer(): Promise<ConnectOfferDTO> {
    return hrisApiClient.post<ConnectOfferDTO>("/me/sign-in/offer");
  }

  /** The offer's page is opened: it counts once for this login. */
  public async openConnectOffer(): Promise<ConnectOfferDTO> {
    return hrisApiClient.post<ConnectOfferDTO>("/me/sign-in/offer/open");
  }

  public async declineConnectOffer(): Promise<void> {
    await hrisApiClient.delete<void>("/me/sign-in/offer");
  }

  public async setPassword(password: string): Promise<void> {
    await hrisApiClient.post<void>("/me/sign-in/password", { password });
  }

  public async removePassword(): Promise<void> {
    await hrisApiClient.post<void>("/me/sign-in/password/remove");
  }

  public async disconnect(provider: SharedProvider): Promise<void> {
    await hrisApiClient.delete<void>(`/me/sign-in/accounts/${provider}`);
  }
}

export const personalSignInService = new PersonalSignInService();
