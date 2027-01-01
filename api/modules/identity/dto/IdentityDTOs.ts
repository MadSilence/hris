import type { CompanyProvider, SharedProvider } from "@/models/identity";

/** Settings → Login & SSO. */
export type IdentityConnectionDTO = {
  configured: boolean;
  /** Read from the address, never chosen. */
  provider: CompanyProvider | null;
  /** The sign-in button's words for a provider not known by name. */
  buttonName: string | null;
  protocol: "OIDC" | "SAML";
  issuer: string | null;
  clientId: string | null;
  /** The secret itself never leaves the server. */
  clientSecretSet: boolean;
  samlMetadataUrl: string | null;
  samlIdpEntityId: string | null;
  samlIdpSsoUrl: string | null;
  samlCertificatesSet: boolean;
  ssoMode: "OFF" | "OPTIONAL" | "REQUIRED";
  ssoSessionHours: number;
  scimEnabled: boolean;
  /** The provider's own second factor stands in for ours. */
  trustIdpMfa: boolean;
  /** Only a System owner may change the provider, its address and the two trusts — an Admin too changes the rest. */
  mayChangeProvider: boolean;
  redirectUri: string;
  samlAcsUrl: string;
  samlEntityId: string;
  scimBaseUrl: string;
  /** `SHARED`: the company's Google Workspace or Microsoft 365 through our application. */
  clientKind: "OWN" | "SHARED";
  /** The pinned organisation: Google's domain, Microsoft's tenant. */
  hostedDomain: string | null;
  tenantId: string | null;
  /** Which of Google and Microsoft a domain can be connected through on this installation. */
  domainProviders: SharedProvider[];
  /** What a tile in the provider's dashboard opens: our own sign-in. */
  tileUrl: string;
  /** An owner believes this provider's email without `email_verified`. */
  trustEmail: boolean;
  /** `yyyy-MM-dd`: the client secret as typed, the SAML certificate as read. Warned 30 and 7 days before. */
  secretExpiresAt: string | null;
  samlCertificateExpiresAt: string | null;
  /** How many people are linked — what *Change provider* and *Remove* undo. */
  linkedCount: number;
  /** How many people's email here differs from the one the provider sent through SCIM — shown, never reconciled. */
  emailDriftCount: number;
  version: number | null;
};

/** The provider and the protocol are never sent: the server reads them from `address` or `samlMetadataXml`. */
export type IdentityConnectionUpdate = Partial<{
  /** An OIDC issuer or its discovery address, or a SAML metadata address. Leave out to keep what is stored. */
  address: string;
  /** An uploaded SAML metadata file's text. */
  samlMetadataXml: string;
  /** An empty string clears it. */
  buttonName: string;
  clientId: string;
  /** Leave out to keep the stored one; an empty string clears it. */
  clientSecret: string;
  ssoMode: string;
  ssoSessionHours: number;
  scimEnabled: boolean;
  trustIdpMfa: boolean;
  trustEmail: boolean;
  /** `yyyy-MM-dd`; an empty string clears it. */
  secretExpiresAt: string;
}> & {
  /** The version the form was read at; null before the first save. A save without it is refused as stale. */
  version: number | null;
};

export type RecogniseIdentityRequest = { address?: string; samlMetadataXml?: string };

/** What an address or a file is, read before anything is saved. */
export type RecognisedIdentityDTO = {
  protocol: "OIDC" | "SAML";
  provider: "OKTA" | "ENTRA" | "OTHER";
  issuer: string | null;
  samlEntityId: string | null;
  samlSsoUrl: string | null;
  samlCertificateExpiresAt: string | null;
  /** How many people's links saving it would remove: another provider, protocol or issuer matches none of them. */
  linksRemoved: number;
};

export type ScimTokenDTO = {
  id: string;
  publicId: string;
  createdAt: string;
  expiresAt: string | null;
  lastUsedAt: string | null;
  lastUsedIp: string | null;
  failureCount: number;
  revokedAt: string | null;
  revokedReason: string | null;
};

export type IssuedScimToken = { token: ScimTokenDTO; secret: string };

export type IdpGroupDTO = {
  id: string;
  displayName: string;
  memberCount: number;
  roles: { id: string; name: string; grantsAdministration: boolean }[];
  version: string;
};

/** `secret`: what the provider said of the client secret; null where there is none of the company's to try. */
export type TestResultDTO = { ok: boolean; message: string; secret: "ACCEPTED" | "REJECTED" | "NOT_CHECKED" | null };
