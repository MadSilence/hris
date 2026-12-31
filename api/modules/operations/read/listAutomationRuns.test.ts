/**
 * @jest-environment node
 */
const runs = jest.fn();
const personRuns = jest.fn();
jest.mock("@/api/modules/automations/services", () => ({
  hrisApiAutomationsService: {
    runs: (...args: unknown[]) => runs(...args),
    personRuns: (...args: unknown[]) => personRuns(...args),
  },
}));

import { LIST_LIMIT } from "../operation";
import { runOperation } from "../registry";

const FLOW = "11111111-1111-4111-8111-111111111111";
const PERSON = "22222222-2222-4222-8222-222222222222";

const run = (id: string, ruleId = FLOW) => ({
  id,
  ruleId,
  ruleName: "Welcome",
  person: { id: PERSON, name: "Ann Doe", avatarUrl: null, jobTitle: null, office: null },
  status: "FAILED",
  reason: "No manager",
  triggerDate: "2026-12-01",
  createdAt: "2026-12-01T08:00:00Z",
  finishedAt: null,
  nextDate: null,
  ranLate: false,
});

const counts = { all: 40, failed: 30, waiting: 0, scheduled: 10, done: 0, inProgress: 0, skipped: 0, cancelled: 0, next7Days: 2 };

type Result = { items: Record<string, unknown>[]; total: number; truncated: boolean; counts?: unknown; notVisibleToYou?: number };

beforeEach(() => {
  runs.mockReset();
  personRuns.mockReset();
});

describe("list_automation_runs", () => {
  it("searches the Activity list by status, with counts that follow the search", async () => {
    runs.mockResolvedValue({ content: [run("r1")], nextCursor: "c", counts, outsideScope: 3 });

    const out = (await runOperation("panel", "list_automation_runs", { automationId: FLOW, status: "FAILED" })) as Result;

    expect(runs).toHaveBeenCalledWith({ automationId: FLOW, chip: "FAILED", size: LIST_LIMIT, countsFollowSearch: true });
    expect(out).toMatchObject({ total: 30, truncated: true, counts, notVisibleToYou: 3 });
    expect(out.items[0]).toMatchObject({ automationName: "Welcome", personName: "Ann Doe", status: "FAILED", reason: "No manager" });
  });

  it("reads a person's runs from their own list, narrowed to one flow when asked", async () => {
    personRuns.mockResolvedValue([run("r1")]);

    const out = (await runOperation("mcp", "list_automation_runs", { personId: PERSON, automationId: FLOW })) as Result;

    expect(personRuns).toHaveBeenCalledWith(PERSON, 0, LIST_LIMIT + 1, FLOW);
    expect(runs).not.toHaveBeenCalled();
    expect(out.items.map((i) => i.id)).toEqual(["r1"]);
  });

  it("says there are more of a person's runs, not how many", async () => {
    personRuns.mockResolvedValue(Array.from({ length: LIST_LIMIT + 1 }, (_, i) => run(`r${i}`)));

    const out = (await runOperation("mcp", "list_automation_runs", { personId: PERSON })) as Result;

    expect(out.items).toHaveLength(LIST_LIMIT);
    expect(out).toMatchObject({ truncated: true });
    expect(out).not.toHaveProperty("total");
  });

  it("refuses a status the list does not have", async () => {
    expect(await runOperation("panel", "list_automation_runs", { status: "BROKEN" })).toMatchObject({
      error: { code: "INVALID_ARGUMENTS" },
    });
    expect(runs).not.toHaveBeenCalled();
  });
});
