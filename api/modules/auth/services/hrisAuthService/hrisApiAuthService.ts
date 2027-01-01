import {
  ChangePasswordRequest,
  CompanyAddressReminderRequest,
  ForgotPasswordRequest,
  InvitePeekResponse,
  PasswordResetPeekResponse,
  EmailChangePeekResponse,
  EmailChangeConfirmResponse,
  ResetPasswordRequest,
} from "@/api/modules/auth/dto";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";

export class HrisApiAuthService {
  /** A POST so the token stays out of access logs. Does not use the link. */
  public async peekInvite(token: string): Promise<InvitePeekResponse> {
    return hrisApiClient.post<InvitePeekResponse>("/auth/invite/peek", { token });
  }

  // The request bodies are strict on the backend — an unknown property is a 422 — so each one is
  // rebuilt from exactly the fields it declares rather than passed through.

  /** Answers the same whether or not the address has an account — the backend never says which. */
  public async forgotPassword(payload: ForgotPasswordRequest): Promise<void> {
    await hrisApiClient.post<void>("/auth/password/forgot", {
      email: payload.email,
      subdomain: payload.subdomain,
    });
  }

  /** Answers the same whether the email holds no account, one or many. */
  public async remindCompanyAddresses(payload: CompanyAddressReminderRequest): Promise<void> {
    await hrisApiClient.post<void>("/auth/company-addresses/remind", { email: payload.email });
  }

  /** A POST so the token stays out of access logs. Does not use the link. */
  public async peekPasswordReset(token: string): Promise<PasswordResetPeekResponse> {
    return hrisApiClient.post<PasswordResetPeekResponse>("/auth/password/peek", { token });
  }

  public async resetPassword(payload: ResetPasswordRequest): Promise<void> {
    await hrisApiClient.post<void>("/auth/password/reset", {
      token: payload.token,
      password: payload.password,
      code: payload.code,
    });
  }

  /** A POST so the token stays out of access logs. Does not use the link. */
  public async peekEmailChange(token: string): Promise<EmailChangePeekResponse> {
    return hrisApiClient.post<EmailChangePeekResponse>("/auth/email-change/peek", { token });
  }

  public async confirmEmailChange(token: string): Promise<EmailChangeConfirmResponse> {
    return hrisApiClient.post<EmailChangeConfirmResponse>("/auth/email-change/confirm", { token });
  }

  /** Signed in: not under `/auth`, and it travels with the session's Bearer. */
  public async changePassword(payload: ChangePasswordRequest): Promise<void> {
    await hrisApiClient.post<void>("/me/password", {
      currentPassword: payload.currentPassword,
      newPassword: payload.newPassword,
    });
  }
}

export const hrisApiAuthService = new HrisApiAuthService();
