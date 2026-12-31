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

  // The suggestions on People and Salary are what a walk on the stub types; each lands on the tool that answers it.
  it.each([
    ["Whose documents expire soon?", "expiring-documents", "list_expiring_documents"],
    ["У кого скоро истекают документы?", "expiring-documents", "list_expiring_documents"],
    ["Who has a change coming up?", "changes-coming", "list_scheduled_changes"],
    ["Make a flow that welcomes new joiners", "flow", "draft_automation"],
    ["Make a welcome survey for new joiners", "form", "draft_form"],
    ["Сделай анкету для новичков", "form", "draft_form"],
    ["Make an onboarding template for engineers", "template", "draft_lifecycle_template"],
    ["Make a confidentiality agreement for contractors", "document", "draft_document_template"],
    ["Make the notice two weeks", "document-edit", "edit_document_template"],
    ["Сделай шаблон онбординга для инженеров", "template", "draft_lifecycle_template"],
  ])("“%s” plays %s", (question, name, tool) => {
    const scenario = SCENARIOS.find((s) => s.matches(question.toLowerCase()));
    expect(scenario?.name).toBe(name);
    const reply = scenario!.play({ ...turn, question });
    expect(reply.kind === "message" && reply.blocks.find((b) => b.type === "tool_use")).toMatchObject({ name: tool });
  });
});
