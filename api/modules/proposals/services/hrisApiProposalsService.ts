import { withProposal } from "@/api/clients/hrisApiClient/proposalScope";
import { ApiError } from "@/components/clients/exceptions";
import { hrisApiProposalsClient } from "../clients";
import type { ApplyInput, ProposalDTO, ProposalPreview } from "../dto";
import { kindOf } from "../kinds";

/** Raised when a proposal's kind is unknown here: it was made by a newer or another client. */
export class UnknownProposalError extends Error {}

/**
 * A proposal's life on the web server: storing one with its preview, and applying it — claimed once, re-checked,
 * then written through the domain's ordinary endpoint as the person, with the proposal named so the journal says
 * which door the change came through.
 */
export class HrisApiProposalsService {
  propose = (operation: string, args: Record<string, unknown>, preview: ProposalPreview) =>
    hrisApiProposalsClient.propose(operation, args, preview);

  get = (id: string) => hrisApiProposalsClient.get(id);

  dismiss = (id: string) => hrisApiProposalsClient.dismiss(id);

  /**
   * Applies a proposal. A second tab, a dismissed or expired one is refused by the claim. When the preview computed now
   * differs from the one the person saw, nothing is written and the proposal is STALE. A refusal of the write itself
   * is recorded as FAILED with its code, and thrown on. A comment typed on the card goes only to a kind that takes one.
   */
  apply = async (id: string, input: ApplyInput = {}): Promise<ProposalDTO> => {
    const proposal = await hrisApiProposalsClient.get(id);
    const kind = kindOf(proposal.operation);
    if (!kind) throw new UnknownProposalError(proposal.operation);
    await hrisApiProposalsClient.claim(id);
    let fresh: ProposalPreview;
    try {
      fresh = await kind.preview(proposal.args);
    } catch (error) {
      await hrisApiProposalsClient.result(id, "FAILED", codeOf(error), null);
      throw error;
    }
    if (fresh.fingerprint !== proposal.preview.fingerprint || fresh.blocked) {
      return hrisApiProposalsClient.result(id, "STALE", null, null);
    }
    try {
      const args =
        kind.takesComment && input.comment !== undefined
          ? { ...proposal.args, comment: input.comment.trim().slice(0, COMMENT_MAX) || undefined }
          : proposal.args;
      const result = small(await withProposal(id, () => kind.apply(args)));
      const applied = await hrisApiProposalsClient.result(id, "APPLIED", null, result);
      return { ...applied, result: applied.result ?? result };
    } catch (error) {
      await hrisApiProposalsClient.result(id, "FAILED", codeOf(error), null).catch(() => undefined);
      throw error;
    }
  };
}

/** As long as the comment the decline window takes. */
const COMMENT_MAX = 1000;

const codeOf = (error: unknown): string => (error instanceof ApiError && error.code ? error.code : "E00500");

/** What the domain answered, kept only when it is small: an id, a status. */
const small = (value: unknown): unknown => {
  if (value === undefined) return null;
  const text = JSON.stringify(value);
  return text.length <= 4_000 ? value : null;
};

export const hrisApiProposalsService = new HrisApiProposalsService();
