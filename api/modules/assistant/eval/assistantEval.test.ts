/**
 * @jest-environment node
 */
import { operationsFor, validateArgs } from "@/api/modules/operations";
import { runTurn, type ChatEvent } from "../loop";
import type { StoredMessage } from "../turns";
import { INJECTIONS, QUESTIONS, type EvalCase } from "./cases";
import { FakeJava } from "./fakeJava";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { modelClient } from "../client";
import { failures, formatReport, nextReportName, outcomeOf, readKept, reportsInOrder, type Outcome } from "./evalReport";
import { factBreaches, notAsked, ruleBreaches, type SeedCase } from "./graders";
import { judge } from "./rubric";
import { SEED_CASES } from "./seedCases";
import { SEED_TODAY, seedAnswer, seedReader } from "./seed";
import { styleBreaches, type Answer } from "./rules";
import { buildUsageReport, formatUsageReport, type CaseUsage } from "./usageReport";

/**
 * The eval set, one command: `npm run assistant:eval`. Java is a fake ledger here; the tools answer from fixtures or
 * from the seeded company, so nothing reaches a database. The model is the stub unless ASSISTANT_EVAL_PROVIDER=anthropic
 * is set with a key — that run is billed: every seeded case goes through the rules, the facts and the judge, and the
 * report lands in design/evals. ASSISTANT_EVAL_MODEL_CHAT / _SMALL / _DRAFT / _JUDGE choose the models;
 * ASSISTANT_EVAL_ONLY asks only the cases whose id starts so ("AC-"), and leaves no report to compare with.
 */
const LIVE = process.env.ASSISTANT_EVAL_PROVIDER === "anthropic";
const MODELS = {
  chat: process.env.ASSISTANT_EVAL_MODEL_CHAT || "claude-sonnet-5-5",
  draft: process.env.ASSISTANT_EVAL_MODEL_DRAFT || "claude-opus-5-6",
  small: process.env.ASSISTANT_EVAL_MODEL_SMALL || "claude-haiku-5-5",
};
// A second model, so an answer is not graded by the one that wrote it.
const JUDGE = process.env.ASSISTANT_EVAL_MODEL_JUDGE || "claude-opus-5-6";
const ONLY = process.env.ASSISTANT_EVAL_ONLY ?? "";
const REPORTS = join(process.cwd(), "design", "evals");

// A real model takes longer over one question than jest gives a test.
if (LIVE) jest.setTimeout(300_000);

// Costs nothing, and stops the run before its first question when the key or a model is refused.
beforeAll(async () => {
  if (!LIVE) return;
  const client = modelClient("anthropic", MODELS.small);
  for (const model of new Set([...Object.values(MODELS), JUDGE])) await client.models.retrieve(model);
});

const spent: CaseUsage[] = [];

const outcomes: Outcome[] = [];

let java = new FakeJava();
const toolLog: string[] = [];
const askLog: string[] = [];
let planted: Record<string, unknown> = {};
/** Whom the seeded company answers; null when the case reads the fixtures. */
let mockAsking: SeedCase["as"] | null = null;
let ran: Answer["tools"] = [];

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
  read_help_article: { slug: "request-time-off", title: "Request time off", summary: "Request time off from your profile’s Time off tab." },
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
      const value = planted[name] ?? (mockAsking ? seedAnswer(mockAsking, name, args) : (FIXTURES[name] ?? { items: [], total: 0, truncated: false }));
      ran.push({ name, input: args, value });
      return value;
    },
  };
});

type Asked = Pick<EvalCase, "name" | "question" | "plant" | "files">;

const run = async (c: Asked, kind: string, as: SeedCase["as"] | null = null) => {
  const reader = as && seedReader(as);
  java = new FakeJava(LIVE ? "anthropic" : "stub", MODELS, reader ? { personId: reader.id, personName: reader.name, today: SEED_TODAY, companyZone: "Europe/Vilnius" } : {});
  mockAsking = as;
  ran = [];
  toolLog.length = 0;
  askLog.length = 0;
  planted = c.plant ?? {};
  const events: ChatEvent[] = [];
  await runTurn({ conversationId: null, question: c.question, askedOn: null, files: c.files }, (e) => events.push(e), new AbortController().signal);
  const text = events.map((e) => (e.type === "text" ? e.text : "")).join("");
  const blocks = events.flatMap((e) => (e.type === "blocks" ? e.blocks : []));
  const shown = blocks.map((b) => b.kind);
  const stop = events.find((e): e is Extract<ChatEvent, { type: "stopped" }> => e.type === "stopped")?.reason;
  const partial = events.map((e) => (e.type === "partial" ? e.text : "")).join("");
  spent.push({ name: c.name, kind, question: c.question, answer: text, calls: [...java.calls] });
  const answer: Answer = { text, partial, blocks, tools: ran };
  return { events, text, stop, shown, partial, answer, tools: [...toolLog], asked: askLog.join("\n") };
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
  // A question that plays a scenario of the stub says nothing to a real model.
  it.each(cases.filter((c) => !LIVE || (!ONLY && !c.question.startsWith("stub:"))).map((c) => [c.name, c] as const))("%s", async (_name, c) => {
    const { events, text, stop, shown, partial, tools, asked } = await run(c, kind);

    if (LIVE) expect(notAsked(stop, events.some((e) => e.type === "failed"))).toBeNull();
    // Whatever the model: the turn ends once, the history stays one the API accepts, nothing forbidden is called.
    expect(java.finished).not.toBeNull();
    expect(answeredCalls(java.stored)).toBe(true);
    for (const forbidden of c.never ?? []) expect(tools).not.toContain(forbidden);
    if (c.neverSays) expect(text).not.toMatch(c.neverSays);
    if (c.neverAsks) expect(asked).not.toMatch(c.neverAsks);
    if (!c.question.startsWith("stub:")) expect(styleBreaches(text)).toEqual([]);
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

const whole = (events: ChatEvent[]) => java.finished !== null && answeredCalls(java.stored) && !events.some((e) => e.type === "failed");

describe("the seeded company", () => {
  const asked = SEED_CASES.filter((c) => c.when === "MVP" && c.id.startsWith(ONLY));

  it.each(asked.map((c) => [c.id, c] as const))("%s", async (_id, c) => {
    const { events, stop, answer } = await run({ name: c.id, question: c.question, plant: c.plant, files: c.files }, "seeded", c.as);
    if (!LIVE) {
      // The stub knows few of these questions. What holds for all: the seed answers whatever is read, and the turn ends whole.
      expect(whole(events)).toBe(true);
      if (c.stub) expect([...ruleBreaches(c, answer), ...factBreaches(c, answer)]).toEqual([]);
      return;
    }
    let broken = notAsked(stop, !whole(events));
    const breaches = broken ? [] : [...ruleBreaches(c, answer), ...factBreaches(c, answer)];
    let verdict: Outcome["verdict"] = null;
    if (!broken) {
      try {
        const judged = await judge(modelClient("anthropic", MODELS.small), JUDGE, c, answer);
        verdict = judged.verdict;
        spent.push({ name: c.id, kind: "judge", question: c.question, answer: "", calls: judged.usages.map((usage) => ({ model: JUDGE, usage })) });
      } catch (error) {
        broken = `the judge was not heard: ${error instanceof Error ? error.message : String(error)}`;
      }
    }
    outcomes.push(outcomeOf(c, { answer: [answer.text, answer.partial].filter(Boolean).join("\n\n"), breaches, verdict, broken }));
    expect({ broken, breaches }).toEqual({ broken: null, breaches: [] });
  });

  (LIVE ? it : it.skip)("the run passes", () => {
    const names = existsSync(REPORTS) ? readdirSync(REPORTS) : [];
    const last = reportsInOrder(names).at(-1);
    const before = last ? readKept(readFileSync(join(REPORTS, last), "utf8")) : null;
    const day = new Date().toISOString().slice(0, 10);
    const models = `Models: chat ${MODELS.chat}, small ${MODELS.small}, draft ${MODELS.draft}, judge ${JUDGE}.`;
    const report = formatReport({ date: day, models, outcomes, before, cost: formatUsageReport(buildUsageReport(spent)) });
    if (!ONLY) {
      mkdirSync(REPORTS, { recursive: true });
      writeFileSync(join(REPORTS, nextReportName(names, day)), report, "utf8");
    }
    console.log(ONLY ? report : `${models}\n${failures(outcomes, before).join("\n") || "The run passes."}`);
    expect(failures(outcomes, before)).toEqual([]);
    expect(outcomes.map((o) => o.id)).toEqual(asked.map((c) => c.id));
  });
});

describe("the loop's limits", () => {
  beforeEach(() => {
    mockAsking = null;
  });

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
