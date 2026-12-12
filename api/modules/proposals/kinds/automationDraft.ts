import { hrisApiAutomationsService } from "@/api/modules/automations/services";
import type { AutomationDefinition } from "@/models/automations";
import { phrase } from "@/models/proposals/proposalWords";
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
    // The builder words each problem beside its field; the card only says how many wait there.
    const problems = check.problems.length;
    return {
      title: phrase("title.automation", { name }),
      changes: [
        { name: phrase("row.trigger"), from: "", to: phrase("value.trigger", { trigger: definition.trigger?.type ?? "none" }) },
        { name: phrase("row.steps"), from: "", to: String(definition.steps.length) },
        { name: phrase("row.matching"), from: "", to: String(check.matchingCount) },
      ],
      warnings: problems > 0 ? [phrase("warning.automationProblems", { count: problems })] : [],
      fingerprint: `problems:${[...check.problems.map((p) => p.code)].sort().join(",")}`,
    };
  },
  apply: async ({ name, definition }) => {
    const created = await hrisApiAutomationsService.create({ name, definition });
    return { automationId: created.id };
  },
};
