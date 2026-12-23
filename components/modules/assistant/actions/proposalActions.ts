"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiProposalsService, refusalsOf, type ApplyInput, type ProposalRefusal, type ProposalStatus } from "@/api/modules/proposals";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

/**
 * Applies a proposal the assistant prepared, as the person. STALE comes back as a success whose status says so — the
 * card asks again rather than showing an error; a refused write is the ordinary error envelope.
 */
export async function applyProposalAction(
  id: string,
  input: ApplyInput = {},
): Promise<ActionResult<{ status: ProposalStatus; sentTo: string | null; automationId: string | null; refused: ProposalRefusal[] }>> {
  try {
    const proposal = await hrisApiProposalsService.apply(id, input);
    const result = proposal.result as { approverName?: unknown; automationId?: unknown } | null;
    return {
      status: ActionStatus.SUCCESS,
      data: {
        status: proposal.status,
        sentTo: typeof result?.approverName === "string" ? result.approverName : null,
        // A drafted flow, created switched off: the draft card opens it in its editor.
        automationId: typeof result?.automationId === "string" ? result.automationId : null,
        refused: refusalsOf(proposal.result),
      },
    };
  } catch (error) {
    return toActionError(error, "applyProposalAction");
  }
}

export async function dismissProposalAction(id: string): Promise<ActionResult<{ status: ProposalStatus }>> {
  try {
    const proposal = await hrisApiProposalsService.dismiss(id);
    return { status: ActionStatus.SUCCESS, data: { status: proposal.status } };
  } catch (error) {
    return toActionError(error, "dismissProposalAction");
  }
}
