import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";

/**
 * Uploaded files on the company's own address (`/uploads/<key>`, relative, image policy `'self'`). A route handler,
 * not a `next.config.ts` rewrite: a rewrite's destination is fixed at build time, `BACKEND_URL` is read at run time.
 */

/** The backend's answer headers a browser needs to show and cache the file — nothing else travels. */
const PASSED_RESPONSE_HEADERS = [
  "content-type",
  "content-length",
  "cache-control",
  "etag",
  "last-modified",
  "content-disposition",
  "content-security-policy",
  "x-content-type-options",
];

/** The browser's revalidation headers, so a cached file is answered 304. */
const PASSED_REQUEST_HEADERS = ["if-none-match", "if-modified-since"];

/** `["company", "logo", "a b.png"]` → `/uploads/company/logo/a%20b.png`; each segment encoded on its own. */
export const uploadPath = (segments: string[]): string =>
  `/uploads/${segments.map((segment) => encodeURIComponent(segment)).join("/")}`;

interface HeaderSource {
  get(name: string): string | null;
}

/** The browser's own headers that go on with the request. */
export const passedRequestHeaders = (browserHeaders: HeaderSource): Record<string, string> => {
  const headers: Record<string, string> = {};
  for (const name of PASSED_REQUEST_HEADERS) {
    const value = browserHeaders.get(name);
    if (value) headers[name] = value;
  }
  return headers;
};

/** The backend's headers the browser gets — the file's type, size and caching; never a cookie. */
export const passedResponseHeaders = (backendHeaders: HeaderSource): Record<string, string> => {
  const headers: Record<string, string> = {};
  for (const name of PASSED_RESPONSE_HEADERS) {
    const value = backendHeaders.get(name);
    if (value) headers[name] = value;
  }
  return headers;
};

export const proxyUpload = async (request: Request, segments: string[]): Promise<Response> => {
  if (segments.length === 0) return new Response(null, { status: 404 });

  let answer: Response;
  try {
    answer = await hrisApiClient.raw(uploadPath(segments), {
      method: "GET",
      headers: { Accept: "*/*", ...passedRequestHeaders(request.headers) },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
  return new Response(answer.status === 304 ? null : answer.body, {
    status: answer.status,
    headers: passedResponseHeaders(answer.headers),
  });
};
