/**
 * @jest-environment node
 */
import type Anthropic from "@anthropic-ai/sdk";

const runOperation = jest.fn();
jest.mock("@/api/modules/operations/registry", () => ({ runOperation: (...args: unknown[]) => runOperation(...args) }));
const run = jest.fn();
jest.mock("@/api/modules/reports/services", () => ({ hrisApiReportsService: { run: (...args: unknown[]) => run(...args) } }));
jest.mock("./turns", () => ({
  assistantTurns: { reserve: jest.fn().mockResolvedValue({}), settle: jest.fn().mockResolvedValue(undefined) },
}));

import { ServerError, ValidationError } from "@/components/clients/exceptions";
import type { ReportDefinition } from "@/api/modules/reports/dto";
import { ORG_UNIT_KINDS } from "@/api/modules/operations/read/listOrgUnits";
import { draftReport } from "./reportDrafting";

const refused = () => new ValidationError("No such measure.", { status: 422, code: "RPT00001" });

const answer = (report: Record<string, unknown>, outcome = "draft") => ({
  content: [{ type: "text", text: JSON.stringify({ outcome, name: "People by office", message: "Here’s a draft.", reportJson: JSON.stringify(report) }) }],
  stop_reason: "end_turn",
  usage: { input_tokens: 10, output_tokens: 10 },
});

const clientAnswering = (...replies: unknown[]) => {
  const create = jest.fn();
  for (const r of replies) create.mockReturnValueOnce({ finalMessage: async () => r });
  return { client: { messages: { stream: create } } as unknown as Anthropic, create };
};

const ROLLING: ReportDefinition = {
  definitionVersion: 1,
  dataset: "PEOPLE",
  population: {
    filters: [{ field: "sys:hire_date", op: "after", value: "TODAY-P90D", includeEmpty: true } as never],
    includeInactive: true,
  },
  shape: "FLOW",
  groupBy: [{ field: "sys:department" }],
  measures: [{ id: "leavers" }],
  time: { mode: "RANGE", range: { from: { relative: "SAME_DATE_LAST_YEAR" }, to: { relative: "TODAY" } }, compareTo: { relative: "SAME_DATE_LAST_YEAR" } },
  sort: [{ by: "measure:leavers", dir: "DESC" }],
  limit: 10,
  chart: { type: "DONUT" },
};

const TURNOVER: ReportDefinition = {
  dataset: "PEOPLE",
  shape: "SERIES",
  measures: [{ id: "turnover_rate" }],
  time: { mode: "RANGE", range: { from: { relative: "SAME_DATE_LAST_YEAR" }, to: { relative: "TODAY" }, step: "MONTH", window: "YEAR" } },
  chart: { type: "LINE" },
};

describe("a change to the report that is open", () => {
  const changed = async (args: Record<string, unknown>, current: ReportDefinition) => {
    const { client } = clientAnswering(answer(args));
    return (await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "change it", current))?.definition;
  };

  beforeEach(() => {
    runOperation.mockReset().mockResolvedValue({ dataset: "PEOPLE", fields: [], measures: [] });
    run.mockReset().mockResolvedValue({ shape: "FLOW", columns: [], rows: [] });
  });

  it("changes only what is named: another split leaves the period rolling and the order, limit and chart where they were", async () => {
    expect(await changed({ groupBy: [{ field: "sys:office" }] }, ROLLING)).toEqual({ ...ROLLING, groupBy: [{ field: "sys:office", bucket: null }] });
  });

  it("runs the report it hands over, not the few arguments that changed it", async () => {
    await changed({ groupBy: [{ field: "sys:office" }] }, ROLLING);
    expect(run).toHaveBeenCalledWith(expect.objectContaining({ measures: [{ id: "leavers" }], time: ROLLING.time, limit: 1 }));
  });

  it("takes a moving date, and moves one end of a range alone", async () => {
    expect((await changed({ from: "TODAY-P29D", to: "TODAY" }, ROLLING))?.time?.range).toEqual({ from: { relative: "TODAY", offset: "-P29D" }, to: { relative: "TODAY" } });
    expect((await changed({ from: "START_OF_THIS_YEAR" }, ROLLING))?.time?.range).toEqual({ from: { relative: "START_OF_THIS_YEAR" }, to: { relative: "TODAY" } });
  });

  it("keeps a filter's own settings when it is only repeated, and takes everything away when asked", async () => {
    const more = await changed({ filters: ["sys:hire_date:after:TODAY-P90D", "sys:office:in:o1"] }, ROLLING);
    expect(more?.population?.filters).toEqual([ROLLING.population?.filters?.[0], { field: "sys:office", op: "in", values: ["o1"] }]);
    expect(more?.population?.includeInactive).toBe(true);
    const less = await changed({ filters: [], groupBy: [], compareTo: "NONE" }, ROLLING);
    expect(less).toMatchObject({ population: { filters: [] }, groupBy: [] });
    expect(less?.time).toEqual({ mode: "RANGE", range: ROLLING.time?.range });
  });

  it("keeps the rolling window for the rate it belongs to only", async () => {
    expect((await changed({ from: "START_OF_THIS_YEAR", to: "TODAY" }, TURNOVER))?.time?.range?.window).toBe("YEAR");
    const other = await changed({ measures: [{ id: "hires" }], from: "START_OF_THIS_YEAR", to: "TODAY" }, TURNOVER);
    expect(other?.time?.range?.window).toBeUndefined();
  });

  it("narrows a list of people without a measure", async () => {
    const list: ReportDefinition = { dataset: "PEOPLE", shape: "TABLE", columns: ["sys:job"], sort: [{ by: "sys:job" }] };
    expect(await changed({ filters: ["sys:office:in:o1"] }, list)).toEqual({
      ...list,
      population: { filters: [{ field: "sys:office", op: "in", values: ["o1"] }] },
    });
  });

  it("sends a date it cannot read back for repair", async () => {
    const { client, create } = clientAnswering(answer({ from: "LAST_WEEK", to: "TODAY" }), answer({ from: "TODAY-P7D", to: "TODAY" }));
    const draft = await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "last week", ROLLING);
    expect(create).toHaveBeenCalledTimes(2);
    expect(draft?.definition.time?.range?.from).toEqual({ relative: "TODAY", offset: "-P7D" });
  });
});

describe("draftReport", () => {
  beforeEach(() => {
    runOperation.mockReset().mockResolvedValue({ dataset: "PEOPLE", fields: [], measures: [{ id: "headcount" }] });
    run.mockReset().mockResolvedValue({ shape: "AGGREGATE", columns: [], rows: [] });
  });

  it("turns the model's arguments into the definition propose_report would save, nothing stored", async () => {
    const { client, create } = clientAnswering(answer({ measures: [{ id: "headcount" }], groupBy: [{ field: "sys:office" }] }));

    const draft = await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "people by office", null);

    expect(draft).toMatchObject({ outcome: "draft", name: "People by office", message: "Here’s a draft." });
    expect(draft?.definition).toMatchObject({ shape: "AGGREGATE", measures: [{ id: "headcount" }], groupBy: [{ field: "sys:office" }] });
    expect(run).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("sends a report that cannot be run back once, with the reason", async () => {
    run.mockRejectedValueOnce(refused());
    const { client, create } = clientAnswering(answer({ measures: [{ id: "nope" }] }), answer({ measures: [{ id: "headcount" }] }));

    const draft = await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "count", { measures: [{ id: "headcount" }] });

    expect(create).toHaveBeenCalledTimes(2);
    const second = create.mock.calls[1][0] as { messages: { content: unknown }[] };
    expect(JSON.stringify(second.messages.at(-1))).toContain("That report cannot be run");
    expect(draft?.definition.measures).toMatchObject([{ id: "headcount" }]);
  });

  it("takes an outage for what it is, not for a mistake a second paid call would mend", async () => {
    const down = new ServerError("Down", { status: 503 });
    run.mockRejectedValue(down);
    const { client, create } = clientAnswering(answer({ measures: [{ id: "headcount" }] }));
    await expect(draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "count", null)).rejects.toBe(down);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("gives the model the company's date, so \"end of last year\" is counted from it", async () => {
    const { client, create } = clientAnswering(answer({ measures: [{ id: "headcount" }] }));

    await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100, today: "2026-12-12 (Europe/Berlin)" }, "headcount at the end of last year", null);

    expect(JSON.stringify((create.mock.calls[0][0] as { messages: unknown[] }).messages[0])).toContain("Today is 2026-12-12");
  });

  it("hands the model the units' ids, however long the catalogue, since a filter by a department's name matches nobody", async () => {
    runOperation.mockImplementation(async (_door: string, name: string, args: { kind?: string }) =>
      name === "list_org_units"
        ? { items: args.kind === "department" ? [{ id: "dep-eng", name: "Engineering", people: 12 }] : [], total: 0, truncated: false }
        : { dataset: "PEOPLE", fields: [{ id: "x", label: "x".repeat(60_000) }], measures: [{ id: "headcount" }] },
    );
    const { client, create } = clientAnswering(answer({ measures: [{ id: "headcount" }] }));

    await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "only Engineering", null);

    const [{ text: system, cache_control }] = (create.mock.calls[0][0] as { system: { text: string; cache_control?: unknown }[] }).system;
    expect(cache_control).toEqual({ type: "ephemeral" });
    expect(system).toContain('"department":[{"id":"dep-eng","name":"Engineering"}]');
    expect(system).toContain("takes the id from the references below, never the name");
    expect(system).toContain("already takes every department under it");
  });

  it("hands over the ids of every kind of unit a report filters by", async () => {
    runOperation.mockImplementation(async (_door: string, name: string, args: { kind?: string }) =>
      name === "list_org_units" ? { items: [{ id: `${args.kind}-1`, name: "One" }] } : { dataset: "PEOPLE", fields: [], measures: [] },
    );
    const { client, create } = clientAnswering(answer({ measures: [{ id: "headcount" }] }));
    await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "only the Lithuanian company", null);
    const [{ text: system }] = (create.mock.calls[0][0] as { system: { text: string }[] }).system;
    for (const kind of ORG_UNIT_KINDS) expect(system).toContain(`"${kind}":[{"id":"${kind}-1"`);
  });

  it("gives up after the repair, rather than handing the editor a report it cannot run", async () => {
    run.mockRejectedValue(refused());
    const { client } = clientAnswering(answer({ measures: [{ id: "nope" }] }), answer({ measures: [{ id: "nope" }] }));

    expect(await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "count", null)).toBeNull();
  });

  it("drops an answer that stopped short of its schema, even when it can be read", async () => {
    const { client } = clientAnswering({ ...answer({ measures: [{ id: "headcount" }] }), stop_reason: "schema_enforcement_failed" });
    expect(await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "count", null)).toBeNull();
    expect(run).not.toHaveBeenCalled();
  });
});
