import { hrisApiProposalsService, type ProposalKind } from "@/api/modules/proposals";
import type { InputSchema, Operation } from "../operation";

/** What the model reads back: the card is up, and nothing happened. */
export const SHOWN =
  "Shown to the person as a card. Nothing has changed: it happens only if they press Apply, within 30 minutes.";

/**
 * A propose tool: computes the card's preview, stores the proposal, and answers with the card. It never writes — the
 * person applies the proposal in the panel, through the domain's own endpoint. Never on the outside door.
 */
export const proposing = <A extends Record<string, unknown>>(
  kind: ProposalKind<A>,
  meta: { description: string; inputSchema: InputSchema },
): Operation<A> => ({
  name: kind.operation,
  description: meta.description,
  kind: "propose",
  doors: ["panel"],
  inputSchema: meta.inputSchema,
  handler: async (args) => {
    const preview = await kind.preview(args);
    if (preview.blocked) {
      return { error: { code: "CANNOT_APPLY", message: preview.blocked } };
    }
    const proposal = await hrisApiProposalsService.propose(kind.operation, args, preview);
    const edit = kind.edit ? await kind.edit(args) : null;
    return {
      proposal: {
        id: proposal.id,
        summary: { title: preview.title, changes: preview.changes, from: preview.from, warnings: preview.warnings ?? [] },
        ...(edit ? { edit } : {}),
      },
      note: SHOWN,
    };
  },
});
