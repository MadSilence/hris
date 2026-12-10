import type { ProposalPreview } from "../dto";

/**
 * One kind of change the assistant may propose: how its card is computed, and how it is applied with the stored
 * arguments. The preview runs twice — when proposed, and again at Apply to see whether the world moved.
 */
export type ProposalKind<A = Record<string, unknown>> = {
  operation: string;
  preview: (args: A) => Promise<ProposalPreview>;
  apply: (args: A) => Promise<unknown>;
};
