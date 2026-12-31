/**
 * The session cookies' names, importable by the edge middleware without the server's API client.
 *
 * `__Host-` prefix: the browser accepts it only with `Secure`, `Path=/` and no `Domain`, so no other company's
 * subdomain can plant or read it. Browsers count `localhost` and `*.localhost` as secure, so plain-http dev works.
 */
export const ACCESS_COOKIE = "__Host-access_token";

/** Must match the backend's `AuthController.REFRESH_COOKIE`: the BFF reads it out of the backend's Set-Cookie. */
export const REFRESH_COOKIE = "__Host-refresh_token";

/** Readable by the page: says a session exists, carries nothing. */
export const SESSION_MARKER_COOKIE = "__Host-has_session";

export const SESSION_COOKIES = [ACCESS_COOKIE, REFRESH_COOKIE] as const;

/**
 * The sign-in challenge between a correct password and an open session. httpOnly
 * and `SameSite=Strict`: the page's script never holds it, and only this app sends it back.
 */
export const MFA_CHALLENGE_COOKIE = "__Host-mfa";

/**
 * A single sign-on in flight: the hash of `state`, checked on the callback, so an answer from the
 * IdP is accepted only by the browser that asked. Ten minutes. `SameSite=Lax` for an answer that is a navigation,
 * `None` for a SAML one, which is a cross-site POST.
 */
export const SSO_STATE_COOKIE = "__Host-sso";

/** "Remember this device" — per host, so per company. Must match the backend's `MfaController`. */
export const TRUSTED_DEVICE_COOKIE = "__Host-td";

/**
 * The browser a six-digit code was asked for in: a random value, only its hash on the server. A code is accepted only
 * together with it, so a code read on a phone is typed into the computer that asked. Ten minutes, httpOnly, per host.
 */
export const EMAIL_CODE_COOKIE = "__Host-code";

/** The page somebody was going to when they asked for a login code: the emailed link cannot carry it. */
export const LOGIN_NEXT_COOKIE = "__Host-login-next";

/** A registration whose code was right: the draft token, half an hour, httpOnly, the root's. */
export const SIGNUP_DRAFT_COOKIE = "__Host-signup";

/**
 * A provider round trip's binding to the browser that started it: set on the
 * origin by `start`, checked on the same origin by `finish`. A handoff carried to another browser opens nothing.
 */
export const PROVIDER_ORIGIN_COOKIE = "__Host-provider-origin";

/**
 * The page a provider's button was on, kept beside the binding: a refusal goes back there saying which provider
 * failed. An invitation's page carries its token, so it is httpOnly like everything here.
 */
export const PROVIDER_BACK_COOKIE = "__Host-provider-back";

/** A registration through Google or Microsoft between the round trip and the company step: the draft's token, ten minutes. */
export const SIGNUP_PROVIDER_COOKIE = "__Host-signup-provider";
