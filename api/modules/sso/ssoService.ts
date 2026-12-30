import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { cookieFrom, refreshTokenFrom, type SessionTokens } from "@/api/modules/auth/services/hrisAuthSessionService";
import type { LoginResponse } from "@/api/modules/auth/dto";
import { isSharedProvider, type SharedProvider } from "@/api/modules/provider/providerService";

/**
 * Whether a company's login page offers its identity provider, and under whose name — and which of Google and Microsoft
 * it shows: those the company uses, never one that could not log anybody in.
 */
export type PublicSso = {
  mode: "OFF" | "OPTIONAL" | "REQUIRED";
  provider: "OKTA" | "ENTRA" | "OTHER" | "GOOGLE_WORKSPACE" | "MICROSOFT_365" | null;
  /** The admin's words for a provider not known by name. */
  buttonName: string | null;
  protocol: "OIDC" | "SAML" | null;
  sharedProviders: SharedProvider[];
  /** The same for an invitation, which has no company button: a domain connection's own provider stays among them. */
  inviteProviders: SharedProvider[];
};

/** What the IdP's answer came to: a session, a second step, or — for Connect — only the link. */
export type SsoOutcome =
  | { kind: "session"; tokens: SessionTokens; returnTo: string | null }
  | { kind: "mfa"; mfa: "CHALLENGE" | "ENROL"; challengeToken: string; returnTo: string | null }
  | { kind: "linked" };

const outcome = (data: LoginResponse, response: Response): SsoOutcome => {
  if (data.mfa === "LINKED") return { kind: "linked" };
  const returnTo = data.returnTo ?? null;
  if ((data.mfa === "CHALLENGE" || data.mfa === "ENROL") && data.challengeToken) {
    return { kind: "mfa", mfa: data.mfa, challengeToken: data.challengeToken, returnTo };
  }
  return { kind: "session", tokens: { accessToken: data.accessToken ?? "", refreshToken: refreshTokenFrom(response) }, returnTo };
};

/** Where the browser goes, and what it must bring back; `answeredByPost` is a SAML answer, a cross-site POST. */
export type SsoStarted = { redirectUrl: string; stateHash: string; answeredByPost: boolean };

/** Single sign-on through the BFF. Java decides; this only carries. */
class SsoService {
  public async publicSso(subdomain: string): Promise<PublicSso> {
    try {
      const read = await hrisApiClient.get<PublicSso>(`/public/company-sso/${encodeURIComponent(subdomain)}`);
      // One button per provider: the company's own Workspace or Microsoft 365 is the company button, not a second one.
      const domain = read.provider === "GOOGLE_WORKSPACE" ? "GOOGLE" : read.provider === "MICROSOFT_365" ? "MICROSOFT" : null;
      const inviteProviders = (read.sharedProviders ?? []).filter(isSharedProvider);
      const sharedProviders = inviteProviders.filter((p) => read.mode === "OFF" || p !== domain);
      return { ...read, sharedProviders, inviteProviders };
    } catch {
      // A login page that cannot ask still shows the password form.
      return { mode: "OFF", provider: null, buttonName: null, protocol: null, sharedProviders: [], inviteProviders: [] };
    }
  }

  public async start(subdomain: string, returnTo: string): Promise<SsoStarted> {
    return hrisApiClient.post("/auth/sso/start", { subdomain, returnTo });
  }

  /** Connect — the signed-in person links their own account. */
  public async connect(returnTo: string): Promise<SsoStarted> {
    return hrisApiClient.post("/auth/sso/connect/start", { returnTo });
  }

  public async callback(body: {
    subdomain: string;
    code: string | null;
    state: string | null;
    iss: string | null;
    stateCookie: string | null;
    trustedDevice: string | null;
  }): Promise<SsoOutcome> {
    const { data, response } = await hrisApiClient.postWithResponse<LoginResponse>("/auth/sso/callback", { ...body });
    return outcome(data, response);
  }

  public async samlAcs(body: {
    subdomain: string;
    samlResponse: string;
    stateCookie: string | null;
    trustedDevice: string | null;
  }): Promise<SsoOutcome> {
    const { data, response } = await hrisApiClient.postWithResponse<LoginResponse>("/auth/saml/acs", { ...body });
    return outcome(data, response);
  }

  public async samlMetadata(subdomain: string): Promise<Response> {
    return hrisApiClient.fetch(`/public/saml-metadata/${encodeURIComponent(subdomain)}`, "application/samlmetadata+xml");
  }
}

export const ssoService = new SsoService();
export { cookieFrom };
