// Past the assistant's barrel on purpose: the barrel holds the loop, which reads this registry.
import { draftDefinition } from "@/api/modules/assistant/drafting";
import { currentTurn } from "@/api/modules/assistant/turnScope";
import { hrisApiProposalsService } from "@/api/modules/proposals";
import { automationDraft } from "@/api/modules/proposals/kinds/automationDraft";
import type { Operation } from "../operation";
import { SHOWN } from "./proposing";

/**
 * Drafts an automation from the person's own words in this message — never from text the chat model wrote, which
 * could carry data it read elsewhere — and leaves it as a card. Applying creates it switched off.
 */
export const draftAutomation: Operation<Record<string, never>> = {
  name: "draft_automation",
  description:
    "Drafts an automation (a rule that reacts to an event and notifies people or creates tasks) from what the person asked in their latest message, and shows it as a card. Nothing is created until they press Apply, and it is created switched off. Takes no arguments: the drafting reads the person's own words.",
  kind: "propose",
  doors: ["panel"],
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const turn = currentTurn();
    if (!turn) return { error: { code: "UNAVAILABLE", message: "Drafting is only available in the assistant's chat." } };
    const draft = await draftDefinition(
      { client: turn.client, turnId: turn.turnId, model: turn.draftModel, maxTokens: turn.maxTokens },
      turn.question,
      null,
    );
    if (!draft) return { error: { code: "NO_DRAFT", message: "The automation could not be drafted from this request." } };
    const args = { name: draft.name, definition: draft.definition };
    const preview = await automationDraft.preview(args);
    const proposal = await hrisApiProposalsService.propose(automationDraft.operation, args, preview);
    return {
      proposal: {
        id: proposal.id,
        summary: { title: preview.title, changes: preview.changes, warnings: preview.warnings ?? [] },
      },
      draftMessage: draft.message,
      couldNotDoAll: draft.outcome === "cantDo",
      note: SHOWN,
    };
  },
};
