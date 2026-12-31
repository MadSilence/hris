import publicConfig from "@/config/publicConfig";
import { companyOfRequest, requestOrigin } from "@/lib/companyAddress";

/**
 * What the doors an outside client knocks on share: the company the
 * request was made to — always its host, never a body — and the path of the one resource a client's token is for.
 */
export const MCP_PATH = "/api/mcp";

type HeaderReader = { get(name: string): string | null };

/** Whether outside clients exist here at all. Off, every door answers as an address that is not there. */
export const doorsHere = (): boolean => process.env.APP_OAUTH_ENABLED === "true";

/** The company a request was made to, or null where there is no door: the feature is off, or this is the root. */
export const doorCompany = (headers: HeaderReader): { subdomain: string; origin: string } | null => {
  if (!doorsHere()) return null;
  const company = companyOfRequest(headers);
  if (!company) return null;
  return { subdomain: company, origin: requestOrigin(headers, publicConfig.web) };
};

/**
 * A client in a browser (the MCP Inspector, a web client) reads the metadata and spends its code across origins. No
 * cookie is ever read on these paths, so any origin may — the token is the credential (MCP's authorization spec).
 */
export const CLIENT_CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
  "Access-Control-Expose-Headers": "WWW-Authenticate, Mcp-Session-Id",
  "Access-Control-Max-Age": "600",
};

/** A body read as it comes and given up at the limit: a declared length is the sender's word. Null when it is over. */
export const readLimited = async (request: Pick<Request, "body">, maxBytes: number): Promise<string | null> => {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let read = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    read += value.byteLength;
    if (read > maxBytes) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
};

/** The response a Java passthrough gave, with its status and body, and the client's CORS. */
export const passThrough = async (response: Response, extra: Record<string, string> = {}): Promise<Response> => {
  const body = await response.text();
  const headers = new Headers({ ...CLIENT_CORS, ...extra });
  headers.set("Content-Type", response.headers.get("content-type") ?? "application/json");
  const cache = response.headers.get("cache-control");
  if (cache) headers.set("Cache-Control", cache);
  return new Response(body, { status: response.status, headers });
};

export const notFound = (): Response =>
  new Response(JSON.stringify({ error: "not_found" }), {
    status: 404,
    headers: { ...CLIENT_CORS, "Content-Type": "application/json" },
  });
