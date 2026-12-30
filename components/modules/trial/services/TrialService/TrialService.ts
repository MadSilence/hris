import { InternalApiClient } from "@/components/clients/apiClient";

/** The company's details after the code. */
export type RegistrationDetails = {
  firstName: string;
  lastName: string;
  companyName: string;
  /** The company's address: the label before the root domain. */
  subdomain: string;
  password: string;
};

/** Registration by code. The cookies (the browser a code is bound to, the draft) are the BFF's; this only sends what was typed. */
export class TrialService {
  constructor(private readonly apiClient: InternalApiClient) {}

  /** A six-digit code to the address; also the resend. */
  public async sendCode(email: string): Promise<void> {
    await this.apiClient.post("/auth/register/code", { email });
  }

  public async verifyCode(email: string, code: string): Promise<void> {
    await this.apiClient.post("/auth/register/verify", { email, code });
  }

  /** The company from a Google or Microsoft draft — no password; answers the new company's own address. */
  public async completeWithProvider(details: Omit<RegistrationDetails, "password">): Promise<{ next: string }> {
    return this.apiClient.post<{ next: string }>("/auth/register/provider-complete", details);
  }

  /** Answers where the browser goes next — the new company's own address. */
  public async complete(details: RegistrationDetails): Promise<{ next: string }> {
    return this.apiClient.post<{ next: string }>("/auth/register/complete", details);
  }
}
