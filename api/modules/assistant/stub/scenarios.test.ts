jest.mock("@/api/modules/users/services/hrisUsersService", () => ({ hrisApiUsersService: { getUser: jest.fn() } }));

import { OPERATIONS } from "@/api/modules/operations/registry";
import { validateArgs } from "@/api/modules/operations/validate";
import { SCENARIOS, type StubTurn } from "./scenarios";

const turn: StubTurn = { question: "", results: [], personId: "4b0f7a3e-1c2d-4e5f-8a9b-0c1d2e3f4a5b", today: "2026-12-12", model: "stub" };

describe("the stub's scenarios", () => {
  // A call the real tool refuses shows its validation text as the answer, which only a live run would reveal.
  // "invalid-arguments" sends a bad call on purpose, to play the refusal.
  it.each(SCENARIOS.filter((s) => s.name !== "invalid-arguments").map((s) => [s.name, s] as const))("%s calls its first tool with arguments the tool accepts", (_name, scenario) => {
    const reply = scenario.play(turn);
    if (reply.kind !== "message") return;
    for (const block of reply.blocks) {
      if (block.type !== "tool_use") continue;
      const operation = OPERATIONS.find((o) => o.name === block.name);
      if (!operation) continue;
      expect(validateArgs(operation.inputSchema, block.input)).toBeNull();
    }
  });
});
