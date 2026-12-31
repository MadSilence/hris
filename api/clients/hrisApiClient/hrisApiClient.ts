import { BackendUnavailableError, errorForStatus, RequestTimeoutError } from "@/components/clients/exceptions";
import { scopedBearer } from "./bearerScope";
import { PROPOSAL_HEADER, scopedProposal } from "./proposalScope";
import { cookies, headers as nextHeaders } from "next/headers";
import publicConfig from "@/config/publicConfig";
import { isPublicBackendPath } from "@/config/security/publicBackendPaths";
import { ACCESS_COOKIE, REFRESH_COOKIE, SESSION_MARKER_COOKIE } from "@/config/security/sessionCookieNames";
import type { SessionTokens } from "@/api/modules/auth/services/hrisAuthSessionService";
import { setSessionCookies } from "@/api/modules/auth/services/sessionCookies";

/**
 * One renewal per refresh token at a time: the backend rotates it on every use, so two calls meeting the same expired
 * token must share one renewal.
 */
const renewals = new Map<string, Promise<SessionTokens | null>>();

/**
 * The 401s a renewal answers: an expired token, and one minted before the person's own access changed — a role edit or
 * an assignment that includes them. The session is fine in both; a fresh token carries the new permissions.
 */
const RENEWABLE = new Set(["TOKEN_INVALID", "PERM_HASH_MISMATCH", "PERM_HASH_LEGACY"]);

/** How long the server may stay silent before the caller hears that it did not answer. */
const ANSWER_TIMEOUT_MS = 60_000;
/** A file is built or read whole before the first byte of its answer. */
const FILE_ANSWER_TIMEOUT_MS = 180_000;

/** One cookie's value out of a `Set-Cookie` header — the refresh token the backend hands back. */
const setCookieValue = (response: Response, name: string): string | undefined => {
  const header = response.headers.get("set-cookie");
  if (!header) return undefined;
  const match = new RegExp(`(?:^|,\\s*)${name.replace(/[-]/g, "\\-")}=([^;]*)`).exec(header);
  return match?.[1] || undefined;
};

type HeaderReader = { get(name: string): string | null };

/** The browser's request, when there is one; outside a request there is nobody to speak for. */
const incomingHeaders = async (): Promise<HeaderReader | null> => {
  try {
    return await nextHeaders();
  } catch {
    return null;
  }
};

/**
 * The real caller's address for the backend (sign-in throttle, journal). Taken only from our own proxies: the address
 * sent is `chain[length − APP_PROXY_HOPS]`, everything left of it is the caller's and dropped. With no hops (as
 * locally) nothing is sent — set the hops in every deployment.
 */
export const callerHeaders = (
  incoming: HeaderReader | null,
  proxyHops: number = proxyHopsFromEnv(),
): Record<string, string> => {
  const chain = (incoming?.get("x-forwarded-for") ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const client = proxyHops > 0 && chain.length >= proxyHops ? chain[chain.length - proxyHops] : undefined;
  const userAgent = incoming?.get("user-agent")?.trim();
  return {
    ...(client ? { "X-Forwarded-For": client } : {}),
    ...(userAgent ? { "User-Agent": userAgent } : {}),
  };
};

/** How many proxies of ours stand in front of this server; anything that is not a whole number counts as none. */
export const proxyHopsFromEnv = (): number => {
  const hops = Number(process.env.APP_PROXY_HOPS ?? 0);
  return Number.isInteger(hops) && hops > 0 ? hops : 0;
};

/** A JWT's `exp`, read without verifying it: only to decide whether to renew, never to trust. */
const tokenExpiry = (token: string): number | null => {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8")) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
};

export class HrisApiClient {
  private readonly BASE_URL: string =
    process.env.BACKEND_URL ||
    (() => {
      const issuer = new URL(publicConfig.auth.issuerUri);
      return issuer.origin;
    })();

  public async get<T>(path: string): Promise<T> {
    return this.request("GET", path);
  }

  public async post<T>(path: string, body?: Record<string, unknown>): Promise<T> {
    return this.request("POST", path, body);
  }

  public async postForm<T>(path: string, formData: FormData): Promise<T> {
    return this.requestForm<T>("POST", path, formData);
  }

  public async put<T, B = unknown>(path: string, body?: B): Promise<T> {
    return this.request<T, B>("PUT", path, body);
  }

  public async delete<T>(path: string): Promise<T> {
    return this.request<T>("DELETE", path);
  }

  public async patch<T, B = unknown>(path: string, body?: B): Promise<T> {
    return this.request<T, B>("PATCH", path, body);
  }

  /** A POST whose response headers matter too — login and refresh, whose `Set-Cookie` carries the refresh token. */
  public async postWithResponse<T>(
    path: string,
    body?: Record<string, unknown>,
    extraHeaders?: Record<string, string>
  ): Promise<{ data: T; response: Response }> {
    const headers = await this.prepareHeaders(path);
    headers.set("Content-Type", "application/json");
    headers.set("Accept", "application/json");
    for (const [name, value] of Object.entries(extraHeaders ?? {})) headers.set(name, value);

    const response = await this.send(path, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
      headers,
      cache: "no-store",
    });

    await this.checkResponseStatus(response);

    return { data: (await response.json()) as T, response };
  }

  /**
   * A passthrough for SCIM: the IdP's request as it came, its own bearer
   * token, the host's company named so Java can check it is the token's. Nothing is logged here — the
   * `Authorization` header is a credential.
   */
  public async scim(path: string, init: { method: string; body?: string; authorization?: string; contentType?: string; subdomain: string }): Promise<Response> {
    const headers = await this.prepareHeaders(path);
    headers.set("Accept", "application/scim+json, application/json");
    if (init.contentType) headers.set("Content-Type", init.contentType);
    if (init.authorization) headers.set("Authorization", init.authorization);
    headers.set("X-Company-Subdomain", init.subdomain);
    return this.send(path, { method: init.method, body: init.body, headers, cache: "no-store" });
  }

  /**
   * A passthrough whose answer is the caller's to read whatever its status: the OAuth endpoints, whose refusals are
   * the client's protocol (`{"error": "invalid_grant"}`) and not the app's; an upload; a read revalidated by its
   * `ETag`. No session travels on a public path.
   */
  public async raw(
    path: string,
    init: { method: string; body?: string | FormData; contentType?: string; headers?: Record<string, string>; timeoutMs?: number },
  ): Promise<Response> {
    const headers = await this.prepareHeaders(path);
    headers.set("Accept", "application/json");
    if (init.contentType) headers.set("Content-Type", init.contentType);
    for (const [name, value] of Object.entries(init.headers ?? {})) headers.set(name, value);
    return this.send(path, { method: init.method, body: init.body, headers, cache: "no-store" },
      init.timeoutMs ?? (init.body instanceof FormData ? FILE_ANSWER_TIMEOUT_MS : ANSWER_TIMEOUT_MS));
  }

  /** A POST with no body either way and headers of its own — sign-out, which sends only the refresh cookie. */
  public async postNoContent(path: string, extraHeaders?: Record<string, string>): Promise<void> {
    const headers = await this.prepareHeaders(path);
    for (const [name, value] of Object.entries(extraHeaders ?? {})) headers.set(name, value);
    const response = await this.send(path, { method: "POST", headers, cache: "no-store" });
    await this.checkResponseStatus(response);
  }

  /**
   * Raw passthrough for endpoints that do not return JSON — exports, ICS feeds. `accept` matters: an endpoint
   * producing `text/calendar` answers 406 to a JSON-only request.
   */
  public async fetch(path: string, accept = "application/json"): Promise<Response> {
    const headers = await this.prepareHeaders(path);
    headers.set("Accept", accept);

    const response = await this.send(path, {
      headers,
      cache: "no-store",
    }, FILE_ANSWER_TIMEOUT_MS);

    await this.checkResponseStatus(response);

    return response;
  }

  /**
   * Raw passthrough for a POST with a JSON body (the People export sends its whole view). The body is returned unread,
   * so a large file streams through.
   */
  public async postForBinary(path: string, body: unknown, accept = "*/*"): Promise<Response> {
    const headers = await this.prepareHeaders(path);
    headers.set("Content-Type", "application/json");
    headers.set("Accept", accept);

    const response = await this.send(path, {
      method: "POST",
      body: JSON.stringify(body ?? {}),
      headers,
      cache: "no-store",
    }, FILE_ANSWER_TIMEOUT_MS);

    await this.checkResponseStatus(response);

    return response;
  }

  /**
   * The only place `fetch` is called. A throw here means the request never reached the backend —
   * it is down, the port is wrong, DNS failed — which is not a 500 from the API.
   */
  private async send(path: string, init: RequestInit, timeoutMs = ANSWER_TIMEOUT_MS): Promise<Response> {
    const response = await this.reach(path, init, timeoutMs);
    // An expired access token is renewed here and the call made once more: a server action, unlike a browser read
    // (`internalApiClient`), does not renew itself.
    if (response.status !== 401 || isPublicBackendPath(path)) return response;
    const sent = new Headers(init.headers);
    if (!sent.get("Authorization")) return response;
    const code = await response.clone().json().then((b: { code?: string }) => b?.code).catch(() => undefined);
    if (!code || !RENEWABLE.has(code)) return response;
    const renewed = await this.renewSession();
    if (!renewed) return response;
    sent.set("Authorization", `Bearer ${renewed}`);
    return this.reach(path, { ...init, headers: sent }, timeoutMs);
  }

  /** The limit ends with the answer's headers: a body may stream for as long as it needs. */
  private async reach(path: string, init: RequestInit, timeoutMs = ANSWER_TIMEOUT_MS): Promise<Response> {
    const silence = new AbortController();
    const timer = setTimeout(() => silence.abort(), timeoutMs);
    try {
      return await fetch(this.BASE_URL + path, { ...init, signal: silence.signal });
    } catch (cause) {
      if (silence.signal.aborted) {
        throw new RequestTimeoutError(`The API did not answer ${path.split("?")[0]} in ${timeoutMs / 1000} s`, { cause });
      }
      throw new BackendUnavailableError(
        `Cannot reach the API at ${this.BASE_URL} — is the backend running?`,
        { cause },
      );
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * The browser's access token, renewed first when it has less than `minValidSeconds` left — for a stream that calls
   * the backend long after its response has started, when no cookie can be written any more. Null when signed out.
   */
  public async freshSessionToken(minValidSeconds: number): Promise<string | null> {
    const token = (await cookies()).get(ACCESS_COOKIE)?.value;
    if (!token) return null;
    const expiresAt = tokenExpiry(token);
    if (expiresAt !== null && expiresAt - Date.now() / 1000 > minValidSeconds) return token;
    return (await this.renewSession()) ?? token;
  }

  /**
   * Trades the refresh cookie for a new pair and writes it back — **only where cookies can be written** (a server
   * action, a route handler). In a server component the write throws, and nothing is traded: renewing there would spend
   * the refresh token the browser still holds, and its next request would be refused. Null when it could not renew.
   */
  private async renewSession(): Promise<string | null> {
    // A client's token is its client's to refresh, never through the browser's cookies.
    if (scopedBearer()) return null;
    let store: Awaited<ReturnType<typeof cookies>>;
    try {
      store = await cookies();
    } catch {
      return null;
    }
    const refreshToken = store.get(REFRESH_COOKIE)?.value;
    if (!refreshToken) return null;
    try {
      // Whether this context may write cookies at all, asked with the one that always says the same: the access token
      // written back would undo a renewal that reached the browser first.
      store.set({ name: SESSION_MARKER_COOKIE, value: "1", httpOnly: false, sameSite: "lax", secure: true, path: "/", maxAge: 30 * 24 * 60 * 60 });
    } catch {
      return null;
    }
    const tokens = await (renewals.get(refreshToken) ?? this.trade(refreshToken));
    // Every call that shared the renewal writes it: any of their answers may be the last to reach the browser.
    if (tokens) setSessionCookies({ cookies: store }, tokens);
    return tokens?.accessToken ?? null;
  }

  private async trade(refreshToken: string): Promise<SessionTokens | null> {
    const renewal = (async () => {
      const headers = new Headers({ Accept: "application/json", Cookie: `${REFRESH_COOKIE}=${refreshToken}` });
      for (const [name, value] of Object.entries(callerHeaders(await incomingHeaders()))) headers.set(name, value);
      const res = await this.reach("/auth/refresh", { method: "POST", headers, cache: "no-store" });
      if (!res.ok) return null;
      const data = (await res.json().catch(() => ({}))) as { accessToken?: string };
      if (!data.accessToken) return null;
      return { accessToken: data.accessToken, refreshToken: setCookieValue(res, REFRESH_COOKIE) };
    })();
    renewals.set(refreshToken, renewal);
    try {
      return await renewal;
    } finally {
      setTimeout(() => renewals.delete(refreshToken), 5_000);
    }
  }

  private async request<T, B = unknown>(
    method: string,
    path: string,
    body?: object | B
  ): Promise<T> {
    const headers = await this.prepareHeaders(path);
    headers.set("Content-Type", "application/json");
    headers.set("Accept", "application/json");

    const response = await this.send(path, {
      method,
      body: body ? JSON.stringify(body) : undefined,
      headers,
      cache: "no-store",
    });

    await this.checkResponseStatus(response);

    if (response.status === 204) {
      return undefined as T;
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      return undefined as T;
    }

    const text = await response.text();
    if (!text) {
      return undefined as T;
    }

    return JSON.parse(text) as T;
  }

  private async requestForm<T>(
    method: string,
    path: string,
    formData: FormData
  ): Promise<T> {
    const headers = await this.prepareHeaders(path);
    headers.set("Accept", "application/json");

    const response = await this.send(path, {
      method,
      body: formData,
      headers,
      cache: "no-store",
    }, FILE_ANSWER_TIMEOUT_MS);

    await this.checkResponseStatus(response);

    return response.json();
  }

  private async prepareHeaders(path: string) {
    // A door that is not the browser calls as its client's person (bearerScope.ts); the cookie is not read at all.
    const token = scopedBearer() ?? (await cookies()).get(ACCESS_COOKIE)?.value ?? "";
    const headers = new Headers();

    if (!isPublicBackendPath(path) && token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    for (const [name, value] of Object.entries(callerHeaders(await incomingHeaders()))) {
      headers.set(name, value);
    }
    const proposal = scopedProposal();
    if (proposal) headers.set(PROPOSAL_HEADER, proposal);

    return headers;
  }

  /**
   * One parse, one shape: every branch keeps `code`, `fieldErrors`, `params` and the request id — anything lost here,
   * the narrowest point between Java and the browser, cannot be recovered further up.
   */
  private async checkResponseStatus(response: Response) {
    if (response.status >= 200 && response.status < 300) {
      return;
    }

    const body = response.headers.get("content-type")?.includes("application/json")
      ? await response.json().catch(() => ({}))
      : {};

    const init = {
      status: response.status,
      code: body?.code ?? undefined,
      fieldErrors: body?.fieldErrors ?? undefined,
      params: Array.isArray(body?.params) ? body.params : undefined,
      offerPasswordReset: body?.offerPasswordReset === true ? true : undefined,
      requestId: response.headers.get("X-Request-Id") ?? undefined,
    };
    const message = body?.message ?? `HTTP ${response.status}`;

    throw errorForStatus(message, init);
  }
}

export const hrisApiClient = new HrisApiClient();
