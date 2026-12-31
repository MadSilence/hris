/**
 * @jest-environment node
 */
import type Anthropic from "@anthropic-ai/sdk";

const runOperation = jest.fn();
jest.mock("@/api/modules/operations/registry", () => ({ runOperation: (...args: unknown[]) => runOperation(...args) }));
const preview = jest.fn();
jest.mock("@/api/modules/proposals/kinds", () => ({ reportKind: { preview: (...args: unknown[]) => preview(...args) } }));
jest.mock("./turns", () => ({
  assistantTurns: { reserve: jest.fn().mockResolvedValue({}), settle: jest.fn().mockResolvedValue(undefined) },
}));

import { ServerError } from "@/components/clients/exceptions";
import { draftReport } from "./reportDrafting";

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

describe("draftReport", () => {
  beforeEach(() => {
    runOperation.mockReset().mockResolvedValue({ dataset: "PEOPLE", fields: [], measures: [{ id: "headcount" }] });
    preview.mockReset().mockResolvedValue({ title: "t", changes: [], fingerprint: "" });
  });

  it("turns the model's arguments into the definition propose_report would save, nothing stored", async () => {
    const { client, create } = clientAnswering(answer({ measures: [{ id: "headcount" }], groupBy: [{ field: "sys:office" }] }));

    const draft = await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "people by office", null);

    expect(draft).toMatchObject({ outcome: "draft", name: "People by office", message: "Here’s a draft." });
    expect(draft?.definition).toMatchObject({ shape: "AGGREGATE", measures: [{ id: "headcount" }], groupBy: [{ field: "sys:office" }] });
    expect(preview).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("sends a report that cannot be run back once, with the reason", async () => {
    preview.mockResolvedValueOnce({ title: "t", changes: [], fingerprint: "", blocked: "No such measure." });
    const { client, create } = clientAnswering(answer({ measures: [{ id: "nope" }] }), answer({ measures: [{ id: "headcount" }] }));

    const draft = await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "count", { measures: [{ id: "headcount" }] });

    expect(create).toHaveBeenCalledTimes(2);
    const second = create.mock.calls[1][0] as { messages: { content: unknown }[] };
    expect(JSON.stringify(second.messages.at(-1))).toContain("No such measure.");
    expect(draft?.definition.measures).toMatchObject([{ id: "headcount" }]);
  });

  it("takes an outage for what it is, not for a mistake a second paid call would mend", async () => {
    const down = new ServerError("Down", { status: 503 });
    preview.mockRejectedValue(down);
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

  it("gives up after the repair, rather than handing the editor a report it cannot run", async () => {
    preview.mockResolvedValue({ title: "t", changes: [], fingerprint: "", blocked: "No such measure." });
    const { client } = clientAnswering(answer({ measures: [{ id: "nope" }] }), answer({ measures: [{ id: "nope" }] }));

    expect(await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "count", null)).toBeNull();
  });

  it("drops an answer that stopped short of its schema, even when it can be read", async () => {
    const { client } = clientAnswering({ ...answer({ measures: [{ id: "headcount" }] }), stop_reason: "schema_enforcement_failed" });
    expect(await draftReport({ client, turnId: "t1", model: "m", maxTokens: 100 }, "count", null)).toBeNull();
    expect(preview).not.toHaveBeenCalled();
  });
});
