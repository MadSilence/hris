import { ForbiddenError, UnauthorizedError } from "@/components/clients/exceptions";

const getUser = jest.fn();
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({
  hrisApiUsersService: { getUser: (...args: unknown[]) => getUser(...args) },
}));

import { cut, LIST_LIMIT, NOT_VISIBLE } from "./operation";
import { isOperationError, OPERATIONS, operationsFor, runOperation } from "./registry";
import { validateArgs } from "./validate";

const ID = "4b0f7a3e-1c2d-4e5f-8a9b-0c1d2e3f4a5b";

describe("the operations registry", () => {
  beforeEach(() => getUser.mockReset());

  it("is pinned: a name, a description or a schema a model reads is a reviewed change", () => {
    expect(
      OPERATIONS.map((o) => ({ name: o.name, kind: o.kind, doors: o.doors, health: o.health, description: o.description, inputSchema: o.inputSchema })),
    ).toMatchSnapshot();
  });

  it("has unique names a model can call, and offers an outside client reads and proposals only", () => {
    const names = OPERATIONS.map((o) => o.name);
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) expect(name).toMatch(/^[a-z][a-z0-9_]{0,63}$/);
    expect(operationsFor("mcp").every((o) => o.kind === "read" || o.kind === "propose")).toBe(true);
    for (const o of OPERATIONS) expect(o.inputSchema.additionalProperties).toBe(false);
  });

  it.each(["get_my_pay", "search_activity", "get_review_cycle_status", "draft_time_off_policy", "draft_hub_post", "draft_hub_page"])(
    "%s answers inside noddo only: the outside door neither lists nor runs it",
    async (name) => {
      expect(operationsFor("panel").map((o) => o.name)).toContain(name);
      expect(operationsFor("mcp").map((o) => o.name)).not.toContain(name);
      expect(await runOperation("mcp", name, {})).toMatchObject({ error: { code: "UNKNOWN_OPERATION" } });
    },
  );

  it("refuses an unknown operation and malformed arguments before any service is called", async () => {
    expect(await runOperation("mcp", "delete_everyone", {})).toEqual({
      error: { code: "UNKNOWN_OPERATION", message: expect.any(String) },
    });
    expect(await runOperation("mcp", "get_person", {})).toEqual({
      error: { code: "INVALID_ARGUMENTS", message: 'Missing argument "personId"' },
    });
    expect(await runOperation("mcp", "get_person", { personId: "not-an-id" })).toMatchObject({
      error: { code: "INVALID_ARGUMENTS" },
    });
    expect(await runOperation("mcp", "get_person", { personId: ID, extra: 1 })).toMatchObject({
      error: { message: 'Unknown argument "extra"' },
    });
    expect(getUser).not.toHaveBeenCalled();
  });

  it("answers a refusal from Java as a result with the dictionary's sentence, not as a thrown error", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    getUser.mockRejectedValue(new ForbiddenError("Access denied", { status: 403, code: "E00403" }));
    const result = await runOperation("mcp", "get_person", { personId: ID });
    expect(isOperationError(result)).toBe(true);
    expect(result).toMatchObject({ error: { code: "E00403" } });
    expect(JSON.stringify(result)).not.toContain("Access denied");
  });

  it("lets a token that stopped working through to the door, which answers 401", async () => {
    getUser.mockRejectedValue(new UnauthorizedError("expired", { status: 401 }));
    await expect(runOperation("mcp", "get_person", { personId: ID })).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("says a field the reader may not see, rather than leaving it empty", async () => {
    getUser.mockResolvedValue({
      id: ID,
      firstName: "Anna",
      lastName: "Berg",
      email: undefined,
      status: "ACTIVE",
      fieldAccess: { phone: "VIEW", room: "VIEW" },
      custom: { phone: "+1" },
    });
    const result = (await runOperation("mcp", "get_person", { personId: ID })) as Record<string, unknown>;
    expect(result.email).toBe(NOT_VISIBLE);
    // A field the reader sees but that holds nothing is empty, not withheld.
    expect(result.fields).toEqual({ phone: "+1", room: null });
  });
});

describe("cut", () => {
  it("keeps at most the limit and says how many there were", () => {
    const many = Array.from({ length: LIST_LIMIT + 5 }, (_, i) => i);
    expect(cut(many)).toEqual({ items: many.slice(0, LIST_LIMIT), total: LIST_LIMIT + 5, truncated: true });
    expect(cut([1, 2], 2)).toEqual({ items: [1, 2], total: 2, truncated: false });
    expect(cut([1, 2], 90).truncated).toBe(true);
  });
});

describe("validateArgs", () => {
  const schema = {
    type: "object" as const,
    properties: {
      on: { type: "string" as const, format: "date" as const },
      n: { type: "integer" as const, minimum: 1, maximum: 3 },
      kinds: { type: "array" as const, items: { type: "string" as const, enum: ["A", "B"] }, maxItems: 2 },
      yes: { type: "boolean" as const },
    },
    additionalProperties: false as const,
  };
  it.each([
    [{ on: "2026-12-06" }, null],
    [{ on: "06.12.2026" }, 'Argument "on": must be a date, YYYY-MM-DD'],
    [{ n: 1.5 }, 'Argument "n": must be a whole number'],
    [{ n: 4 }, 'Argument "n": at most 3'],
    [{ kinds: ["A", "C"] }, 'Argument "kinds": must be one of A, B'],
    [{ kinds: ["A", "B", "A"] }, 'Argument "kinds": at most 2 items'],
    [{ yes: "true" }, 'Argument "yes": must be true or false'],
    [[], "The arguments must be an object"],
    [undefined, null],
  ])("%j → %s", (args, expected) => {
    expect(validateArgs(schema, args)).toBe(expected);
  });
});
