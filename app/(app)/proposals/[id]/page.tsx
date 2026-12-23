import { notFound } from "next/navigation";
import { NotFoundError } from "@/components/clients/exceptions";
import { hrisApiProposalsService, kindOf, type ProposalDTO, type ProposalEdit } from "@/api/modules/proposals";
import { ProposalPage } from "@/components/modules/assistant/proposals/ProposalPage";

/** The page a proposal's link opens. A proposal that is not the reader's is not found, as Java answers it. */
export default async function ProposalRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let proposal: ProposalDTO;
  try {
    proposal = await hrisApiProposalsService.get(id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
  const kind = kindOf(proposal.operation);
  // The edit is computed again rather than stored: it reads the world as it is now, as the card's Apply does.
  const edit: ProposalEdit | null =
    proposal.status === "PROPOSED" && kind?.edit ? await kind.edit(proposal.args).catch(() => null) : null;
  const decision = proposal.args.decision;
  return (
    <ProposalPage
      proposal={{
        id: proposal.id,
        origin: proposal.origin,
        clientName: proposal.clientName,
        operation: proposal.operation,
        preview: proposal.preview,
        status: proposal.status,
        errorCode: proposal.errorCode,
        result: proposal.result,
        createdAt: proposal.createdAt,
        ...(decision === "APPROVE" || decision === "REJECT" ? { decision } : {}),
      }}
      edit={edit}
    />
  );
}
