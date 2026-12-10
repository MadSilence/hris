import { hrisApiAutomationsService } from "@/api/modules/automations/services";
import type { AutomationDefinition } from "@/models/automations";
import type { ProposalKind } from "./proposalKind";

export type AutomationDraftArgs = { name: string; definition: AutomationDefinition };

/**
 * An automation the assistant drafted. Applying creates it switched off: it does nothing until its author turns it
 * on in the builder, after the builder's own checks. Stale when the builder now finds different problems.
 */
export const automationDraft: ProposalKind<AutomationDraftArgs> = {
  operation: "draft_automation",
  preview: async ({ name, definition }) => {
    const check = await hrisApiAutomationsService.check({ definition });
    const problems = check.problems.map((p) => p.message);
    return {
      title: `Create the automation “${name}”, switched off`,
      changes: [
        { name: "Trigger", from: "", to: definition.trigger?.type ?? "none" },
        { name: "Steps", from: "", to: String(definition.steps.length) },
        { name: "People it matches now", from: "", to: String(check.matchingCount) },
      ],
      warnings: problems,
      fingerprint: `problems:${[...check.problems.map((p) => p.code)].sort().join(",")}`,
    };
  },
  apply: async ({ name, definition }) => {
    const created = await hrisApiAutomationsService.create({ name, definition });
    return { automationId: created.id };
  },
};
