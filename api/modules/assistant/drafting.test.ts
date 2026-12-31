/**
 * @jest-environment node
 */
import type Anthropic from "@anthropic-ai/sdk";

const check = jest.fn();
jest.mock("@/api/modules/automations/services", () => ({
  hrisApiAutomationsService: { catalog: async () => ({ triggers: [] }), check: (...args: unknown[]) => check(...args) },
}));
jest.mock("@/content/help", () => ({ helpArticle: () => null }));
jest.mock("./turns", () => ({
  assistantTurns: { reserve: async () => ({}), settle: async () => undefined },
}));

import { ServerError, UnauthorizedError, ValidationError } from "@/components/clients/exceptions";
import { draftDefinition } from "./drafting";

const answer = (definition: Record<string, unknown>) => ({
  content: [{ type: "text", text: JSON.stringify({ outcome: "draft", name: "Welcome", message: "Here’s a draft.", definitionJson: JSON.stringify(definition) }) }],
  stop_reason: "end_turn",
  usage: { input_tokens: 10, output_tokens: 10 },
});

const clientAnswering = (...replies: unknown[]) => {
  const create = jest.fn();
  for (const r of replies) create.mockReturnValueOnce({ finalMessage: async () => r });
  return { client: { messages: { stream: create } } as unknown as Anthropic, create };
};

const call = (client: Anthropic) => ({ client, turnId: "t1", model: "m", maxTokens: 100, today: "2026-12-12 (Europe/Berlin)" });
const wrong = { trigger: { type: "DATE_OFFSET", dateField: "HIRE_DATE" }, steps: [{ id: "s1", type: "CREATE_TASK", delayDays: 2 }] };
const right = { trigger: { type: "DATE_OFFSET", field: "HIRE_DATE" }, steps: [{ id: "s1", type: "CREATE_TASK" }] };

describe("draftDefinition", () => {
  beforeEach(() => check.mockReset());

  it("tells the model the field names Java reads", async () => {
    check.mockResolvedValue({ problems: [] });
    const { client, create } = clientAnswering(answer(right));
    await draftDefinition(call(client), "a task when someone joins", null);
    const [system] = (create.mock.calls[0][0] as { system: { text: string; cache_control?: unknown }[] }).system;
    expect(system.text).toContain("A delay is when, never a field of its own");
    expect(system.text).toContain('eventConditions: one condition, never a list and never "filters"');
    expect(system.text).toContain("is written in braces, {fullName} or {leaveStart}");
    expect(system.cache_control).toEqual({ type: "ephemeral" });
  });

  it("gives the model the company's date, so a relative date in the request is not its guess", async () => {
    check.mockResolvedValue({ problems: [] });
    const { client, create } = clientAnswering(answer(right));
    await draftDefinition(call(client), "a task a month after someone joins", null);
    expect(JSON.stringify((create.mock.calls[0][0] as { messages: unknown[] }).messages[0])).toContain("Today is 2026-12-12");
  });

  it("sends a definition Java cannot read back once for repair, instead of handing it on", async () => {
    check.mockRejectedValueOnce(new ValidationError("Validation error.", { status: 422 })).mockResolvedValue({ problems: [] });
    const { client, create } = clientAnswering(answer(wrong), answer(right));

    const draft = await draftDefinition(call(client), "a task when someone joins", null);

    expect(create).toHaveBeenCalledTimes(2);
    expect(JSON.stringify((create.mock.calls[1][0] as { messages: unknown[] }).messages.at(-1))).toContain("could not read the definition");
    expect(draft?.definition).toEqual(right);
  });

  it.each([
    ["an outage", new ServerError("Down", { status: 503 })],
    ["an ended session", new UnauthorizedError("Session ended", { status: 401 })],
  ])("takes %s for what it is, not for a mistake a second paid call would mend", async (_, error) => {
    check.mockRejectedValue(error);
    const { client, create } = clientAnswering(answer(right), answer(right));
    await expect(draftDefinition(call(client), "a task when someone joins", null)).rejects.toBe(error);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("gives up when the repair is still unreadable", async () => {
    check.mockRejectedValue(new ValidationError("Validation error.", { status: 422 }));
    const { client } = clientAnswering(answer(wrong), answer(wrong));
    expect(await draftDefinition(call(client), "a task when someone joins", null)).toBeNull();
  });

  it("drops an answer that stopped short of its schema, even when it can be read", async () => {
    const { client } = clientAnswering({ ...answer(right), stop_reason: "schema_enforcement_failed" });
    expect(await draftDefinition(call(client), "a task when someone joins", null)).toBeNull();
    expect(check).not.toHaveBeenCalled();
  });
});
