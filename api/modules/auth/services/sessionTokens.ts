import type { LoginResponse } from "@/api/modules/auth/dto";
import { REFRESH_COOKIE } from "@/config/security/sessionCookieNames";

export type SessionTokens = {
  accessToken: string;
  /** Absent when the backend chose not to rotate the refresh token on this call. */
  refreshToken?: string;
};

/**
 * What a way in comes to: a session, or a second step first. A challenge carries
 * no token that opens anything; its value goes into the `__Host-mfa` cookie, never to the page.
 */
export type SignInResult =
  | { kind: "session"; tokens: SessionTokens }
  | { kind: "mfa"; mfa: "CHALLENGE" | "ENROL"; challengeToken: string };

/** One cookie's value out of the backend's `Set-Cookie` header(s). */
export const cookieFrom = (response: Response, name: string): string | undefined => {
  const header = response.headers.get("set-cookie");
  if (!header) return undefined;

  const match = new RegExp(`(?:^|,\\s*)${name.replace(/[-]/g, "\\-")}=([^;]*)`).exec(header);
  const value = match?.[1];
  // A logout answers with the same cookie emptied; an empty value is not a token.
  return value ? value : undefined;
};

/**
 * Reads the refresh token out of the backend's `Set-Cookie`, which is addressed to this server, not the browser — so the
 * route can set it as a cookie of our own.
 */
export const refreshTokenFrom = (response: Response): string | undefined => cookieFrom(response, REFRESH_COOKIE);

export const sessionTokensOf = (data: LoginResponse, response: Response): SessionTokens => ({
  accessToken: data.accessToken ?? "",
  refreshToken: refreshTokenFrom(response),
});

/** The one reading of a sign-in's answer, whichever way in it was. */
export const signInResultOf = (data: LoginResponse, response: Response): SignInResult =>
  (data.mfa === "CHALLENGE" || data.mfa === "ENROL") && data.challengeToken
    ? { kind: "mfa", mfa: data.mfa, challengeToken: data.challengeToken }
    : { kind: "session", tokens: sessionTokensOf(data, response) };
