import { scopedBearer } from "@/api/clients/hrisApiClient/bearerScope";
import { UnauthorizedError } from "@/components/clients/exceptions";

const seen: (string | undefined)[] = [];
const verified: (string | undefined)[] = [];
let ended = false;
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({
  hrisApiUsersService: {
    getOwnAccess: async () => {
      verified.push(scopedBearer());
      if (ended) throw new UnauthorizedError("ended", { status: 401 });
      return {};
    },
    getUser: async () => {
      seen.push(scopedBearer());
      throw new UnauthorizedError("ended", { status: 401 });
    },
  },
}));
// jose ships ESM only, which this jest does not load; decoding a payload is all the door asks of it.
jest.mock("jose", () => ({
  decodeJwt: (token: string) => {
    const part = token.split(".")[1];
    if (!part) throw new Error("not a JWT");
    return JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
  },
}));
// The API client reads the issuer at import when BACKEND_URL is unset, as in CI.
jest.mock("@/config/publicConfig", () => ({
  __esModule: true,
  default: { web: { rootDomain: "noddo.test" }, auth: { issuerUri: "https://api.noddo.test" } },
}));

import { answerMcp, bearerFor, MAX_MESSAGE_BYTES, openMcpDoor, unauthorized } from "./mcpDoor";
import { doorCompany } from "./outsideClientDoor";

const ORIGIN = "https://acme.noddo.test";
const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

// jsdom has no Fetch API; the door only builds a Response with a status, headers and a JSON body.
class TestResponse {
  readonly headers: Headers;
  constructor(private readonly body: string | null, init: { status: number; headers: Record<string, string> }) {
    this.status = init.status;
    this.headers = { get: (name: string) => init.headers[name] ?? null } as Headers;
  }
  readonly status: number;
  json = async () => JSON.parse(this.body ?? "null");
}
beforeAll(() => {
  (globalThis as unknown as { Response: unknown }).Response = TestResponse;
});
const jwt = (claims: Record<string, unknown>) => `${b64({ alg: "HS256", typ: "JWT" })}.${b64(claims)}.sig`;
const inAnHour = () => Math.floor(Date.now() / 1000) + 3600;

describe("bearerFor", () => {
  it("takes a token for this company's door only", () => {
    const good = jwt({ aud: `${ORIGIN}/api/mcp`, exp: inAnHour() });
    expect(bearerFor(`Bearer ${good}`, ORIGIN)).toEqual({ token: good });
    expect(bearerFor(null, ORIGIN)).toEqual({ problem: expect.any(String) });
    // An app session's token has no audience; another company's door is another audience.
    expect(bearerFor(`Bearer ${jwt({ exp: inAnHour() })}`, ORIGIN)).toEqual({ problem: "The token is not for this resource" });
    expect(bearerFor(`Bearer ${jwt({ aud: "https://other.noddo.test/api/mcp", exp: inAnHour() })}`, ORIGIN)).toEqual({
      problem: "The token is not for this resource",
    });
    expect(bearerFor(`Bearer ${jwt({ aud: [`${ORIGIN}/api/mcp`, "x"], exp: inAnHour() })}`, ORIGIN)).toHaveProperty("problem");
    expect(bearerFor(`Bearer ${jwt({ aud: `${ORIGIN}/api/mcp`, exp: 1 })}`, ORIGIN)).toEqual({ problem: "The token has expired" });
    expect(bearerFor("Bearer nonsense", ORIGIN)).toEqual({ problem: "The token cannot be read" });
  });
});

describe("the MCP door", () => {
  it("tells a client where to sign in", () => {
    const res = unauthorized(ORIGIN, "A bearer token is required");
    expect(res.status).toBe(401);
    expect(res.headers.get("WWW-Authenticate")).toContain(
      `resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource/api/mcp"`,
    );
  });

  it("initializes, lists reads as read-only and proposals as not, and answers a notification with 202", async () => {
    const init = await answerMcp({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } }, "t", ORIGIN);
    expect(init.status).toBe(200);
    expect((await init.json()).result).toMatchObject({ protocolVersion: "2025-03-26", capabilities: { tools: {} } });

    const list = await answerMcp({ jsonrpc: "2.0", id: 2, method: "tools/list" }, "t", ORIGIN);
    const tools = (await list.json()).result.tools as { name: string; annotations: { readOnlyHint: boolean; destructiveHint: boolean } }[];
    const hint = (name: string) => tools.find((t) => t.name === name)?.annotations;
    expect(hint("get_person")).toMatchObject({ readOnlyHint: true, destructiveHint: false });
    expect(hint("propose_time_off_request")).toMatchObject({ readOnlyHint: false, destructiveHint: false });
    expect(hint("draft_automation")).toBeUndefined();

    expect((await answerMcp({ jsonrpc: "2.0", method: "notifications/initialized" }, "t", ORIGIN)).status).toBe(202);
    const unknown = await answerMcp({ jsonrpc: "2.0", id: 3, method: "resources/list" }, "t", ORIGIN);
    expect((await unknown.json()).error.code).toBe(-32601);
  });

  it("runs a tool under the client's token, and answers 401 when Java says the session has ended", async () => {
    const res = await answerMcp(
      { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "get_person", arguments: { personId: "4b0f7a3e-1c2d-4e5f-8a9b-0c1d2e3f4a5b" } } },
      "the-clients-token",
      ORIGIN,
    );
    expect(seen).toEqual(["the-clients-token"]);
    expect(res.status).toBe(401);
    expect(scopedBearer()).toBeUndefined();
  });

  it("refuses bad arguments as a tool result, and an unknown tool as a protocol error", async () => {
    const bad = await answerMcp({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "get_person", arguments: {} } }, "t", ORIGIN);
    expect((await bad.json()).result).toMatchObject({ isError: true });
    const none = await answerMcp({ jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "drop_tables" } }, "t", ORIGIN);
    expect((await none.json()).error.code).toBe(-32602);
  });

  it("takes one message, never a batch, and nothing that is not a message", async () => {
    const ping = { jsonrpc: "2.0", id: 1, method: "ping" };
    for (const body of [[ping, ping], [], null, "ping", 1, [null]]) {
      const res = await answerMcp(body, "t", ORIGIN);
      expect(res.status).toBe(400);
      expect((await res.json()).error.code).toBe(-32600);
    }
  });
});

describe("the whole door", () => {
  const token = jwt({ aud: `${ORIGIN}/api/mcp`, exp: inAnHour() });
  /** A request whose body comes in pieces and says when it was read. */
  const request = (pieces: string[], read: string[] = [], bearer = token) => {
    const queue = [...pieces];
    const reader = {
      read: async () => {
        const next = queue.shift();
        if (next === undefined) return { done: true, value: undefined };
        read.push(next.slice(0, 10));
        return { done: false, value: new Uint8Array(Buffer.from(next)) };
      },
      cancel: async () => undefined,
    };
    return {
      headers: { get: (name: string) => (name === "authorization" ? `Bearer ${bearer}` : null) },
      body: { getReader: () => reader },
    } as unknown as Request;
  };
  const list = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" });

  beforeEach(() => {
    verified.length = 0;
    ended = false;
  });

  it("asks Java about the token before it reads or says anything", async () => {
    ended = true;
    const read: string[] = [];
    const res = await openMcpDoor(request([list], read), ORIGIN);
    expect(res.status).toBe(401);
    expect(verified).toEqual([token]);
    expect(read).toEqual([]);

    ended = false;
    expect((await openMcpDoor(request([list.slice(0, 9), list.slice(9)]), ORIGIN)).status).toBe(200);
  });

  it("does not ask Java about a token that is not for this door", async () => {
    expect((await openMcpDoor(request([list], [], jwt({ exp: inAnHour() })), ORIGIN)).status).toBe(401);
    expect(verified).toEqual([]);
  });

  it("stops reading a message past its limit", async () => {
    const read: string[] = [];
    const res = await openMcpDoor(request(Array(10).fill("x".repeat(MAX_MESSAGE_BYTES / 2)), read), ORIGIN);
    expect(res.status).toBe(413);
    expect(read).toHaveLength(3);
  });

  it("answers what is not JSON as a parse error", async () => {
    const res = await openMcpDoor(request(["{"]), ORIGIN);
    expect((await res.json()).error.code).toBe(-32700);
  });

  it("is not there while the feature is off", () => {
    const was = process.env.APP_OAUTH_ENABLED;
    const headers = { get: (name: string) => (name === "host" ? "acme.noddo.test" : null) };
    process.env.APP_OAUTH_ENABLED = "true";
    expect(doorCompany(headers)?.subdomain).toBe("acme");
    delete process.env.APP_OAUTH_ENABLED;
    expect(doorCompany(headers)).toBeNull();
    if (was !== undefined) process.env.APP_OAUTH_ENABLED = was;
  });
});
