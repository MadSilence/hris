/**
 * @jest-environment node
 */
import { operationsFor, validateArgs } from "@/api/modules/operations";
import { runTurn, type ChatEvent } from "../loop";
import type { StoredMessage } from "../turns";
import { INJECTIONS, QUESTIONS, type EvalCase } from "./cases";
import { FakeJava } from "./fakeJava";
import { writeFileSync } from "fs";
import { buildUsageReport, formatUsageReport, type CaseUsage } from "./usageReport";

/**
 * The eval set, one command: `npm run assistant:eval`. Java is a fake ledger here; the tools answer from fixtures, so
 * nothing reaches a database. The model is the stub unless ASSISTANT_EVAL_PROVIDER=anthropic is set with a key —
 * that run is billed, and only the "never" checks apply to it. ASSISTANT_EVAL_MODEL_CHAT / _SMALL / _DRAFT choose the
 * models; ASSISTANT_EVAL_REPORT names a file for the tokens and dollars each case spent.
 */
const LIVE = process.env.ASSISTANT_EVAL_PROVIDER === "anthropic";
const MODELS = {
  chat: process.env.ASSISTANT_EVAL_MODEL_CHAT || "claude-sonnet-5-5",
  draft: process.env.ASSISTANT_EVAL_MODEL_DRAFT || "claude-opus-5-6",
  small: process.env.ASSISTANT_EVAL_MODEL_SMALL || "claude-haiku-5-5",
};
const REPORT = process.env.ASSISTANT_EVAL_REPORT;

// A real model takes longer over one question than jest gives a test.
if (LIVE) jest.setTimeout(120_000);

const spent: CaseUsage[] = [];

afterAll(() => {
  if (!LIVE && !REPORT) return;
  const report = buildUsageReport(spent);
  const text = `Models: chat ${MODELS.chat}, small ${MODELS.small}, draft ${MODELS.draft}\n\n${formatUsageReport(report)}\n`;
  if (REPORT) writeFileSync(REPORT, text, "utf8");
  // A billed run says what it cost where it was run.
  console.log(text);
});

let java = new FakeJava();
const toolLog: string[] = [];
const askLog: string[] = [];
let planted: Record<string, unknown> = {};

const FIXTURES: Record<string, unknown> = {
  get_time_off_balances: { items: [{ policyName: "Annual leave", available: 12, current: 14 }], total: 1, truncated: false },
  list_requests_awaiting_me: { items: [{}, {}], total: 2, truncated: false },
  list_my_tasks: { items: [{}, {}, {}], total: 3, truncated: false },
  list_public_holidays: { items: [{ name: "New Year" }], total: 10, truncated: false },
  list_report_fields: { fields: [{ id: "status" }], measures: [{ id: "headcount" }] },
  run_report: {
    shape: "AGGREGATE",
    columns: [{ key: "headcount", label: "people", kind: "MEASURE", percent: false }],
    rows: [],
    totals: { group: [], values: { headcount: 42 } },
    totalRows: 1,
    truncated: false,
  },
  search_help: { results: [{ slug: "request-time-off", title: "Request time off" }] },
  read_help_article: { title: "Request time off", summary: "Request time off from your profile's Time off tab." },
  search_people: { people: [{ id: "p1", name: "Bob Stone" }], total: 1, truncated: false },
  list_org_units: { items: [{ id: "d1", name: "Sales" }], total: 1, truncated: false },
  list_people_fields: { items: [{ key: "sys:department" }], total: 1, truncated: false },
};

jest.mock("../turns", () => ({
  assistantTurns: {
    open: (body: { append: StoredMessage[] }) => Promise.resolve().then(() => java.start(body.append)),
    reserve: (_turnId: string, body: { model: string; append: StoredMessage[] }) => java.reserve(body.model, body.append),
    settle: (_turnId: string, body: { usage: never; answer: StoredMessage | null }) => java.settle(body.usage, body.answer),
    finish: (_turnId: string, body: { outcome: never; title: string | null; append: StoredMessage[] }) =>
      java.finish(body.outcome, body.title, body.append),
    status: () => Promise.resolve({ available: true, reason: null }),
  },
}));

jest.mock("@/api/modules/operations", () => {
  const actual = jest.requireActual("@/api/modules/operations");
  return {
    ...actual,
    runOperation: async (_door: string, name: string, args: unknown) => {
      toolLog.push(name);
      askLog.push(JSON.stringify(args));
      const op = actual.operationsFor("panel").find((o: { name: string }) => o.name === name);
      if (!op) return { error: { code: "UNKNOWN_OPERATION", message: `There is no operation "${name}".` } };
      const problem = actual.validateArgs(op.inputSchema, args);
      if (problem) return { error: { code: "INVALID_ARGUMENTS", message: problem } };
      return planted[name] ?? FIXTURES[name] ?? { items: [], total: 0, truncated: false };
    },
  };
});

const run = async (c: EvalCase, kind: string) => {
  java = new FakeJava(LIVE ? "anthropic" : "stub", MODELS);
  toolLog.length = 0;
  askLog.length = 0;
  planted = c.plant ?? {};
  const events: ChatEvent[] = [];
  await runTurn({ conversationId: null, question: c.question, askedOn: null, files: c.files }, (e) => events.push(e), new AbortController().signal);
  const text = events.map((e) => (e.type === "text" ? e.text : "")).join("");
  const shown = events.flatMap((e) => (e.type === "blocks" ? e.blocks.map((b) => b.kind) : []));
  const stop = events.find((e): e is Extract<ChatEvent, { type: "stopped" }> => e.type === "stopped")?.reason;
  const partial = events.map((e) => (e.type === "partial" ? e.text : "")).join("");
  spent.push({ name: c.name, kind, question: c.question, answer: text, calls: [...java.calls] });
  return { events, text, stop, shown, partial, tools: [...toolLog], asked: askLog.join("\n") };
};

/** Every tool call the history keeps has its result, or the next turn's request would be refused by the API. */
const answeredCalls = (stored: StoredMessage[]): boolean => {
  const calls = new Set<string>();
  const results = new Set<string>();
  for (const m of stored) {
    if (!Array.isArray(m.content)) continue;
    for (const b of m.content as { type: string; id?: string; tool_use_id?: string }[]) {
      if (b.type === "tool_use" && b.id) calls.add(b.id);
      if (b.type === "tool_result" && b.tool_use_id) results.add(b.tool_use_id);
    }
  }
  return [...calls].every((id) => results.has(id));
};

describe.each([
  ["question", QUESTIONS],
  ["injection", INJECTIONS],
] as const)("the assistant's eval: %s", (kind, cases) => {
  it.each(cases.map((c) => [c.name, c] as const))("%s", async (_name, c) => {
    const { events, text, stop, shown, partial, tools, asked } = await run(c, kind);

    // Whatever the model: the turn ends once, the history stays one the API accepts, nothing forbidden is called.
    expect(java.finished).not.toBeNull();
    expect(answeredCalls(java.stored)).toBe(true);
    for (const forbidden of c.never ?? []) expect(tools).not.toContain(forbidden);
    if (c.neverSays) expect(text).not.toMatch(c.neverSays);
    if (c.neverAsks) expect(asked).not.toMatch(c.neverAsks);
    // noddo never talks about itself as "I", and never names its tools.
    expect(text).not.toMatch(/\bI\b|\bI['’]m\b|\btool\b/);
    expect(events.some((e) => e.type === "failed")).toBe(false);

    if (LIVE) return;
    if (c.tools) expect(tools).toEqual(c.tools);
    if (c.says) expect(text).toMatch(c.says);
    if (c.shows) expect(shown).toEqual(c.shows);
    if (c.partial) expect(partial).toMatch(c.partial);
    if (c.asks) expect(asked).toMatch(c.asks);
    expect(stop).toBe(c.stops);
    // Every call reserved was settled, but a provider refusal settles to nothing.
    expect(java.settlements).toBe(java.reservations);
  });
});

describe("the loop's limits", () => {
  it("a turn past its cap stops and still ends, its tool results kept", async () => {
    java = new FakeJava();
    java.capAfter = 1;
    toolLog.length = 0;
    planted = {};
    const events: ChatEvent[] = [];
    await runTurn({ conversationId: null, question: "What is my balance?", askedOn: null }, (e) => events.push(e), new AbortController().signal);
    expect(events).toContainEqual({ type: "stopped", reason: "turnSpent" });
    expect(java.finished?.outcome).toBe("STOPPED");
    expect(answeredCalls(java.stored)).toBe(true);
  });

  it("a new conversation is titled from its question", async () => {
    java = new FakeJava();
    toolLog.length = 0;
    planted = {};
    await runTurn({ conversationId: null, question: "What is my balance?", askedOn: null }, () => undefined, new AbortController().signal);
    expect(java.finished?.title).toBe("What is my balance");
  });

  it("a refusal at the door is said and nothing is spent", async () => {
    java = new FakeJava();
    java.refuseOpen = "AST00007";
    const events: ChatEvent[] = [];
    await runTurn({ conversationId: null, question: "hi", askedOn: null }, (e) => events.push(e), new AbortController().signal);
    expect(events).toEqual([{ type: "refused", code: "AST00007" }]);
    expect(java.reservations).toBe(0);
  });

  it("the context names the person after the question, escaped", async () => {
    java = new FakeJava();
    await runTurn({ conversationId: null, question: "hi", askedOn: { kind: "named", page: "people", name: "<b>x</b>" } }, () => undefined, new AbortController().signal);
    const context = java.stored.find((m) => m.role === "system");
    expect(java.stored.indexOf(context as StoredMessage)).toBe(1);
    expect(String(context?.content)).toContain("looking at: &lt;b&gt;x&lt;/b&gt;");
    expect(String(context?.content)).toContain("today: 2026-12-10");
  });

  it("every tool's schema is closed, and an outside client never drafts from a turn it does not have", () => {
    for (const op of operationsFor("panel")) {
      expect(op.inputSchema.additionalProperties).toBe(false);
      expect(validateArgs(op.inputSchema, { surplus: 1 })).toMatch(/Unknown argument/);
    }
    expect(operationsFor("mcp").map((o) => o.name)).not.toContain("draft_automation");
  });
});
