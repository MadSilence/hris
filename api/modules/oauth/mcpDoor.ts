import { decodeJwt } from "jose";

import { withBearer } from "@/api/clients/hrisApiClient/bearerScope";
import { UnauthorizedError } from "@/components/clients/exceptions";
import { isOperationError, operationsFor, runOperation } from "@/api/modules/operations";
import { CLIENT_CORS, MCP_PATH } from "./outsideClientDoor";

/**
 * The MCP door (INTEGRATION_FOUNDATION_PLAN.md 6.4; MCP 2025-06-18, Streamable HTTP, stateless): JSON-RPC over POST,
 * answered as JSON, no session and no server-sent stream. It reads the operations registry for the `mcp` door and runs
 * a tool as the token's person — the token passes to Java, which decides everything (AI_HELPER_DESIGN.md § 4.3).
 *
 * Written by hand rather than with the official SDK, which is not among the approved dependencies: the stateless subset
 * is `initialize`, `ping`, `tools/list` and `tools/call`.
 */
export const PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26"] as const;
const SERVER_INFO = { name: "noddo", title: "noddo", version: "1.0.0" };

type JsonRpcRequest = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };
type JsonRpcResponse = {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string };
};

const json = (status: number, body: unknown, extra: Record<string, string> = {}): Response =>
  new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { ...CLIENT_CORS, "Content-Type": "application/json", "Cache-Control": "no-store", ...extra },
  });

/** 401 with the address of the resource metadata, which is how a client finds where to sign in (RFC 9728 § 5.1). */
export const unauthorized = (origin: string, description: string): Response =>
  json(401, { error: "invalid_token", error_description: description }, {
    "WWW-Authenticate": `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource${MCP_PATH}", error="invalid_token", error_description="${description}"`,
  });

/** A body that is not JSON (JSON-RPC's -32700). */
export const unparsable = (): Response => json(400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });

/**
 * A token for this resource and no other (RFC 8707): an app token, or one issued for another company's door, is refused
 * here before anything runs. Java checks it again against the session the token belongs to.
 */
export const bearerFor = (authorization: string | null, origin: string): { token: string } | { problem: string } => {
  const match = /^Bearer\s+(\S+)$/i.exec(authorization ?? "");
  if (!match) return { problem: "A bearer token is required" };
  try {
    const claims = decodeJwt(match[1]);
    const audiences = Array.isArray(claims.aud) ? claims.aud : claims.aud ? [claims.aud] : [];
    if (audiences.length !== 1 || audiences[0] !== `${origin}${MCP_PATH}`) return { problem: "The token is not for this resource" };
    if (typeof claims.exp === "number" && claims.exp * 1000 <= Date.now()) return { problem: "The token has expired" };
    return { token: match[1] };
  } catch {
    return { problem: "The token cannot be read" };
  }
};

const rpcError = (id: JsonRpcRequest["id"], code: number, message: string): JsonRpcResponse => ({
  jsonrpc: "2.0",
  id: id ?? null,
  error: { code, message },
});

const handle = async (message: JsonRpcRequest): Promise<JsonRpcResponse | null> => {
  const isNotification = message.id === undefined;
  if (message?.jsonrpc !== "2.0" || typeof message.method !== "string") return rpcError(null, -32600, "Invalid request");
  switch (message.method) {
    case "initialize": {
      const asked = String(message.params?.protocolVersion ?? "");
      const version = (PROTOCOL_VERSIONS as readonly string[]).includes(asked) ? asked : PROTOCOL_VERSIONS[0];
      return {
        jsonrpc: "2.0",
        id: message.id ?? null,
        result: {
          protocolVersion: version,
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO,
          instructions:
            "noddo, the company's HR system, read as the signed-in person: you see what they may see. You cannot change anything; a change is made by the person in noddo.",
        },
      };
    }
    case "ping":
      return isNotification ? null : { jsonrpc: "2.0", id: message.id ?? null, result: {} };
    case "tools/list":
      return {
        jsonrpc: "2.0",
        id: message.id ?? null,
        result: {
          tools: operationsFor("mcp").map((o) => ({
            name: o.name,
            description: o.description,
            inputSchema: o.inputSchema,
            annotations: { readOnlyHint: o.kind === "read", openWorldHint: false },
          })),
        },
      };
    case "tools/call": {
      const name = String(message.params?.name ?? "");
      const result = await runOperation("mcp", name, message.params?.arguments ?? {});
      if (isOperationError(result) && (result.error.code === "UNKNOWN_OPERATION")) {
        return rpcError(message.id, -32602, result.error.message);
      }
      const failed = isOperationError(result);
      return {
        jsonrpc: "2.0",
        id: message.id ?? null,
        result: {
          content: [{ type: "text", text: JSON.stringify(result) }],
          ...(failed ? {} : { structuredContent: result }),
          isError: failed,
        },
      };
    }
    default:
      if (message.method.startsWith("notifications/")) return null;
      return isNotification ? null : rpcError(message.id, -32601, `Method not found: ${message.method}`);
  }
};

/** One POST: a message or a batch. Notifications alone are answered 202 with no body. */
export const answerMcp = async (body: unknown, token: string, origin: string): Promise<Response> => {
  const messages = Array.isArray(body) ? body : [body];
  if (messages.length === 0) return json(400, rpcError(null, -32600, "Empty batch"));
  try {
    const answers = await withBearer(token, async () => {
      const out: JsonRpcResponse[] = [];
      for (const m of messages) {
        const a = await handle(m as JsonRpcRequest);
        if (a) out.push(a);
      }
      return out;
    });
    if (answers.length === 0) return json(202, null);
    return json(200, Array.isArray(body) ? answers : answers[0]);
  } catch (error) {
    if (error instanceof UnauthorizedError) return unauthorized(origin, "The session has ended");
    throw error;
  }
};
