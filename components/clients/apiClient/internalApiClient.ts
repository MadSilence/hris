import {
  ApiErrorInit,
  BackendUnavailableError,
  BadRequestError,
  ConflictError,
  NotEntitledError,
  ForbiddenError,
  NotFoundError,
  RequestTimeoutError,
  ServerError,
  UnauthorizedError,
  ValidationError,
} from "@/components/clients/exceptions";

/**
 * A 401 may only mean a rotated perm-hash (role edit, impersonation) with requests in flight on the old token, so ask
 * once whether the session is dead before redirecting. Single-flight, cached for a second. The probe must reach Java —
 * a route that decodes the cookie locally answers "alive" for any cookie.
 */
const SESSION_PROBE_PATH = "/api/me/access";

/** How long a read may keep its skeleton before the region says it did not load. */
const READ_TIMEOUT_MS = 10_000;

/** A fetch that never got an answer rejects with the browser's own words ("Failed to fetch"), written for nobody. */
const reach = async (url: string, init: RequestInit): Promise<Response> => {
  try {
    return await fetch(url, init);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    if (error instanceof DOMException && error.name === "TimeoutError") throw new RequestTimeoutError(`No answer in time from ${url}`);
    throw new BackendUnavailableError(`Could not reach ${url}`);
  }
};
let sessionProbe: Promise<boolean> | null = null;

const REFRESH_PATH = "/api/auth/refresh";
/** The backend's "confirm it is you" — a 403 that the step-up dialog answers. */
export const STEP_UP_REQUIRED = "AUTH00009";
let refreshInFlight: Promise<boolean> | null = null;

/**
 * Trades the refresh token for a new access token, once. Single-flight: a page's dozen queries 401 together, and
 * concurrent refreshes would race with a token already rotated away. A failure is an answer, not an error: the
 * refresh token is gone, which is what the login redirect is for.
 */
async function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch(REFRESH_PATH, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
    })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        // Cleared at once: the next 401 after a failed refresh should try again, and a successful one leaves nothing to reuse.
        setTimeout(() => {
          refreshInFlight = null;
        }, 0);
      });
  }
  return refreshInFlight;
}

/**
 * Wrapped so tests can observe the redirect: jsdom's location is read-only. Carries the page along so signing in
 * again returns to it; `reason=ended` makes the login say why the person is there.
 */
export const sessionNavigation = {
  redirectToLogin() {
    const next = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/login?${new URLSearchParams({ next, reason: "ended" }).toString()}`);
  },
};

/**
 * Answers "is the session definitely gone", not "did the probe succeed": a network failure (backend down) is not
 * an answer and keeps the person where they are; only a 401 is.
 */
async function isSessionAlive(): Promise<boolean> {
  if (!sessionProbe) {
    sessionProbe = fetch(SESSION_PROBE_PATH, { credentials: "same-origin", cache: "no-store" })
      // 304 counts as alive (the probe honours If-None-Match). Anything other than a 401 is not a verdict.
      .then((response) => response.ok || response.status !== 401)
      .catch(() => true);
    void sessionProbe.finally(() => {
      setTimeout(() => {
        sessionProbe = null;
      }, 1000);
    });
  }
  return sessionProbe;
}

export class InternalApiClient {
  private readonly apiPath = "/api";
  public constructor(private readonly basePath: string) {}

  public async get<T>(path: string): Promise<T> {
    return this.request<T>("GET", path);
  }

  public async post<T>(path: string, body?: Record<string, unknown>): Promise<T> {
    return this.request<T>("POST", path, body);
  }

  /**
   * A read whose question is too long for an address — a search, a report's run. Refused, it answers in its own place
   * as a GET does, instead of raising the "Access denied" of a refused action.
   */
  public async query<T>(path: string, body?: Record<string, unknown>): Promise<T> {
    return this.request<T>("POST", path, body, true);
  }

  public async put<T, B extends object = Record<string, unknown>>(path: string, body?: B): Promise<T> {
    return this.request<T>("PUT", path, body);
  }

  public async fetch(path: string, init?: RequestInit): Promise<Response> {
    const url = this.basePath + this.apiPath + path;
    let response = await reach(url, { ...init, credentials: "same-origin" });

    if (response.status === 401 && (await this.shouldRetryAfterRefresh(path))) {
      response = await reach(url, { ...init, credentials: "same-origin" });
    }

    await this.throwIfError(response, path, (init?.method ?? "GET") === "GET");
    return response;
  }

  /**
   * A multipart upload that reports its progress, which `fetch` cannot. Same renewal, replay and error shaping as
   * every other call: the answer is turned back into a `Response` and read through `throwIfError`.
   */
  public async upload<T>(path: string, form: FormData, onProgress?: (percent: number) => void): Promise<T> {
    const url = this.basePath + this.apiPath + path;
    const send = () =>
      new Promise<Response>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", url);
        xhr.withCredentials = true;
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable && onProgress) onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
        };
        xhr.onload = () => {
          const headers = new Headers();
          const type = xhr.getResponseHeader("content-type");
          if (type) headers.set("content-type", type);
          const requestId = xhr.getResponseHeader("X-Request-Id");
          if (requestId) headers.set("X-Request-Id", requestId);
          resolve(new Response(xhr.status === 204 ? null : xhr.responseText || null, { status: xhr.status, headers }));
        };
        xhr.onerror = () => reject(new BackendUnavailableError(`Upload to ${path} failed`));
        xhr.send(form);
      });

    let response = await send();
    if (response.status === 401 && (await this.shouldRetryAfterRefresh(path))) response = await send();
    await this.throwIfError(response, path, false);
    onProgress?.(100);
    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
  }

  /** Whether this 401 is worth one renewal and a replay. Not on the login page, and never for the refresh call itself (a loop). */
  private async shouldRetryAfterRefresh(path: string): Promise<boolean> {
    if (typeof window === "undefined") return false;
    if (window.location.pathname.startsWith("/login")) return false;
    if (path.startsWith("/auth/")) return false;
    return refreshSession();
  }

  private async request<T>(method: string, path: string, body?: object, isRead = method === "GET"): Promise<T> {
    const url = this.basePath + this.apiPath + path;

    const headers: Record<string, string> = {};
    const hasBody = body !== undefined;
    if (hasBody) headers["Content-Type"] = "application/json";

    const send = () =>
      reach(url, {
        method,
        headers,
        body: hasBody ? JSON.stringify(body) : undefined,
        credentials: "same-origin",
        // A read sent as a POST is a search or a report's run, which may honestly take longer.
        ...(method === "GET" ? { signal: AbortSignal.timeout(READ_TIMEOUT_MS) } : {}),
      });

    let response = await send();

    // An expired access token: renew once, then replay.
    if (response.status === 401 && (await this.shouldRetryAfterRefresh(path))) {
      response = await send();
    }

    await this.throwIfError(response, path, isRead);

    const text = await response.text();
    if (!text) {
      // @ts-expect-error – allow void/undefined for endpoints that return no JSON
      return undefined;
    }
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new ServerError(`Invalid JSON received from ${path}`);
    }
  }

  private async throwIfError(response: Response, path: string, isRead: boolean) {
    if (response.ok || response.status === 304) return;

    let message: string | undefined;
    let code: string | undefined;
    let fieldErrors: Record<string, string> | undefined;
    let params: string[] | undefined;
    let offerPasswordReset: boolean | undefined;
    let requestId: string | undefined;
    const ct = response.headers.get("content-type") || "";
    try {
      if (ct.includes("application/json")) {
        const data = await response.json().catch(() => ({}));
        message = (data && (data.message || data.error)) ?? undefined;
        code = data?.code ?? undefined;
        requestId = typeof data?.requestId === "string" ? data.requestId : undefined;
        fieldErrors = data?.fieldErrors ?? undefined;
        params = Array.isArray(data?.params) ? data.params : undefined;
        offerPasswordReset = data?.offerPasswordReset === true ? true : undefined;
      } else {
        const text = await response.text().catch(() => "");
        message = text?.trim();
      }
    } catch {
      // ignore parsing errors, fall back to generic message
    }

    const friendly = message || `HTTP ${response.status} while fetching ${path}`;
    const init: ApiErrorInit = {
      status: response.status,
      code,
      fieldErrors,
      params,
      requestId: response.headers.get("X-Request-Id") ?? requestId,
      offerPasswordReset,
    };

    switch (response.status) {
      case 400:
        throw new BadRequestError(friendly, init);
      case 404:
        throw new NotFoundError(friendly, init);
      case 401: {
        // Redirect only if the session is really dead (see SESSION_PROBE_PATH). A stale in-flight request
        // still throws, so the caller can refetch with the current token.
        //
        // An impersonated session whose subject is blocked ends at the login too: the only refresh token the
        // browser holds is the subject's — the actor's was deliberately replaced when impersonation started.
        const onLoginPage =
          typeof window === "undefined" || window.location.pathname.startsWith("/login");
        const isProbe = path === SESSION_PROBE_PATH.replace("/api", "");
        if (!onLoginPage && !isProbe && !(await isSessionAlive())) {
          sessionNavigation.redirectToLogin();
        }
        throw new UnauthorizedError(friendly, init);
      }
      case 403: {
        // The error travels with the event, code included, so a refusal with its own sentence (U00037) keeps it.
        const forbidden = new ForbiddenError(friendly, init);
        // "Confirm it is you" (AUTH00009) is a question, not a refusal: the step-up dialog answers it and
        // the call is replayed. Dispatched as a refusal it would paint "Access denied".
        if (typeof window !== "undefined" && !isRead && init.code !== STEP_UP_REQUIRED) {
          window.dispatchEvent(new CustomEvent("hris:forbidden", { detail: forbidden }));
        }
        throw forbidden;
      }
      case 402:
        throw new NotEntitledError(friendly, init);
      case 409:
        throw new ConflictError(friendly, init);
      case 422:
        throw new ValidationError(friendly, init);
      case 429:
      case 500:
      case 502:
      case 503:
      default:
        throw new ServerError(friendly, init);
    }
  }
}
