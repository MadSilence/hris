"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiProposalsService, type ProposalStatus } from "@/api/modules/proposals";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

/**
 * Applies a proposal the assistant prepared, as the person. STALE comes back as a success whose status says so — the
 * card asks again rather than showing an error; a refused write is the ordinary error envelope.
 */
export async function applyProposalAction(id: string): Promise<ActionResult<{ status: ProposalStatus }>> {
  try {
    const proposal = await hrisApiProposalsService.apply(id);
    return { status: ActionStatus.SUCCESS, data: { status: proposal.status } };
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
