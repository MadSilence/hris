// Past the assistant's barrel on purpose: the barrel holds the loop, which reads this registry.
import { draftDefinition } from "@/api/modules/assistant/drafting";
import { currentTurn } from "@/api/modules/assistant/turnScope";
import { hrisApiAutomationsService } from "@/api/modules/automations/services";
import type { AutomationDefinition } from "@/models/automations";
import type { Operation } from "../operation";

/** A flow drafted in the chat, as its card draws it and the editor creates it. */
export type FlowDraftCard = { name: string; definition: AutomationDefinition };

/** A flow the draft tool returned: drawn as its card, stored nowhere until the person opens it in the editor. */
export const flowDraftOf = (value: unknown): FlowDraftCard | null => {
  if (typeof value !== "object" || value === null || !("flow" in value)) return null;
  const f = (value as { flow?: Partial<FlowDraftCard> }).flow;
  return f && typeof f.name === "string" && f.definition && Array.isArray(f.definition.steps) ? { name: f.name, definition: f.definition } : null;
};

/**
 * Drafts an automation from the person's own words in this message and the files they attached — never from text the chat model wrote, which
 * could carry data it read elsewhere — and leaves it as a card. Opening it in the editor creates it switched off.
 */
export const draftAutomation: Operation<Record<string, never>> = {
  name: "draft_automation",
  description:
    "Drafts a flow (a rule that reacts to an event and notifies people or creates tasks) from what the person asked in their latest message, and shows it as a card. Nothing is created until they press Open in editor, and it is created switched off. Takes no arguments: the drafting reads the person's own words.",
  kind: "propose",
  doors: ["panel"],
  health: "none",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const turn = currentTurn();
    if (!turn) return { error: { code: "UNAVAILABLE", message: "Drafting is only available in the assistant's chat." } };
    const draft = await draftDefinition(
      { client: turn.client, turnId: turn.turnId, model: turn.draftModel, maxTokens: turn.maxTokens, today: turn.today },
      [...(turn.files ?? []), turn.question].join("\n\n"),
      null,
    );
    if (!draft) return { error: { code: "NO_DRAFT", message: "The flow could not be drafted from this request." } };
    const { name, definition } = draft;
    const check = await hrisApiAutomationsService.check({ definition });
    return {
      flow: { name, definition } satisfies FlowDraftCard,
      trigger: definition.trigger?.type ?? null,
      steps: definition.steps.length,
      peopleItMatchesNow: check.matchingCount,
      thingsToFixBeforeItCanBeTurnedOn: check.problems.length,
      draftMessage: draft.message,
      couldNotDoAll: draft.outcome === "cantDo",
      note: "Shown to the person as a card. Nothing is created until they open it in the editor, and it is created switched off.",
    };
  },
};
