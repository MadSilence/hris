import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";

/** What the consent screen shows (Java's `OAuthService.Consent`). */
export type OAuthConsent = {
  clientId: string;
  clientName: string;
  clientHost: string;
  companyName: string;
  redirectHost: string;
  access: string;
};

/** Show the consent, or send the browser back to the client with an error. */
export type OAuthAnswer = { consent: OAuthConsent | null; redirect: string | null };

const enc = encodeURIComponent;

/**
 * An outside client's OAuth on the company's own address (INTEGRATION_FOUNDATION_PLAN.md batch 1). The metadata and the
 * token are public calls whose answers — refusals included — are the client's protocol, so they pass through as they
 * came. The consent is asked with the person's own session.
 */
class HrisOAuthService {
  serverMetadata(subdomain: string): Promise<Response> {
    return hrisApiClient.raw(`/public/oauth/${enc(subdomain)}/authorization-server`, { method: "GET" });
  }

  resourceMetadata(subdomain: string): Promise<Response> {
    return hrisApiClient.raw(`/public/oauth/${enc(subdomain)}/protected-resource`, { method: "GET" });
  }

  token(subdomain: string, form: string): Promise<Response> {
    return hrisApiClient.raw(`/public/oauth/${enc(subdomain)}/token`, {
      method: "POST",
      body: form,
      contentType: "application/x-www-form-urlencoded",
    });
  }

  consent(params: Record<string, string>): Promise<OAuthAnswer> {
    return hrisApiClient.get<OAuthAnswer>(`/oauth/authorize/consent?${new URLSearchParams(params).toString()}`);
  }

  decide(approve: boolean, params: Record<string, string>): Promise<OAuthAnswer> {
    return hrisApiClient.post<OAuthAnswer>("/oauth/authorize", { approve, params });
  }
}

export const hrisOAuthService = new HrisOAuthService();
