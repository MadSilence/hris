import type { NextRequest } from "next/server";
import { withErrorMiddleware } from "./errorMiddleware";
import { BackendUnavailableError, BadRequestError, ConflictError, errorForStatus, ServerError } from "@/components/clients/exceptions";
import { reportError } from "@/lib/monitoring/reportError";

// `next/server` needs the Fetch API's globals, which jsdom lacks; the middleware only calls `NextResponse.json`.
jest.mock("next/server", () => ({
  NextResponse: {
    json: (body: unknown, init: { status: number; headers?: Record<string, string> }) => ({
      status: init.status,
      headers: init.headers ?? {},
      json: async () => body,
    }),
  },
}));
jest.mock("@/lib/monitoring/reportError", () => ({ reportError: jest.fn() }));
jest.mock("@/api/modules/auth/services/jwtService", () => ({ UnauthorizedError: class extends Error {} }));

const run = async (error: unknown) => {
  const handler = withErrorMiddleware(async () => {
    throw error;
  });
  return (await handler({} as NextRequest, undefined)) as unknown as {
    status: number;
    headers: Record<string, string>;
    json: () => Promise<{ code?: string; message?: string; requestId?: string }>;
  };
};

describe("withErrorMiddleware", () => {
  beforeEach(() => {
    (reportError as jest.Mock).mockClear();
    jest.spyOn(console, "error").mockImplementation(() => undefined);
  });
  afterEach(() => jest.restoreAllMocks());

  it("never sends the text of a fault, and reports it", async () => {
    for (const fault of [
      new TypeError("Cannot read properties of undefined (reading 'id')"),
      new BackendUnavailableError("Cannot reach the API at http://10.0.0.7:8081"),
      new ServerError("NullPointerException", { status: 500, code: "E00000" }),
    ]) {
      const body = await (await run(fault)).json();
      expect(body.message).toBeUndefined();
      expect(JSON.stringify(body)).not.toContain("10.0.0.7");
      expect(reportError).toHaveBeenLastCalledWith(fault, "route");
    }
  });

  it("hands the request id on, in the header and in the body", async () => {
    const res = await run(new ServerError("Boom", { status: 500, requestId: "req-1" }));
    expect(res.headers["X-Request-Id"]).toBe("req-1");
    expect((await res.json()).requestId).toBe("req-1");
  });

  it("does not report a refusal", async () => {
    const res = await run(new ConflictError("Taken", { status: 409, code: "X" }));
    expect((await res.json()).message).toBe("Taken");
    expect(reportError).not.toHaveBeenCalled();
  });

  it("keeps a refusal for asking too often a 429, with its code (the fifth wrong code, a resend too soon)", async () => {
    const res = await run(new ServerError("Too many", { status: 429, code: "AUTH00002" }));
    expect(res.status).toBe(429);
    expect((await res.json()).code).toBe("AUTH00002");
  });

  it("answers the status the backend gave, one with no class of its own included", async () => {
    for (const status of [405, 413, 415]) {
      const res = await run(errorForStatus("Refused", { status, code: "E00413" }));
      expect(res.status).toBe(status);
      expect((await res.json()).code).toBe("E00413");
    }
    expect(reportError).not.toHaveBeenCalled();
  });

  it("answers 400 to a payload the route itself could not read", async () => {
    expect((await run(new BadRequestError("Invalid segment payload."))).status).toBe(400);
  });

  it("answers a real server failure 500", async () => {
    const res = await run(new ServerError("Boom", { status: 500 }));
    expect(res.status).toBe(500);
  });

  it("keeps the classes it already knew", async () => {
    const res = await run(new ConflictError("Taken", { status: 409, code: "X" }));
    expect(res.status).toBe(409);
  });
});
