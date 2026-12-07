/** One of a person's sessions — `GET /auth/sessions` (R1.1). */
export type SessionDTO = {
  id: string;
  authMethod: "PASSWORD" | "OIDC" | "SAML" | "GOOGLE" | "MICROSOFT" | "EMAIL_CODE" | "OAUTH_CLIENT";
  createdAt: string;
  lastSeenAt: string;
  userAgent: string | null;
  ip: string | null;
  /** OAUTH_CLIENT only: what the outside client calls itself, and the host of its id (INTEGRATION_FOUNDATION_PLAN.md 1.6). */
  clientName?: string | null;
  clientHost?: string | null;
  /** The session this browser is in. */
  isCurrent: boolean;
};

export type SessionsEndedDTO = { ended: number };
