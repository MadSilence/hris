import { hrisApiProposalsService, summaryInEnglish, type ProposalKind, type ProposalPreview } from "@/api/modules/proposals";
import type { HealthCarry, InputSchema, Operation, OperationError } from "../operation";

type Lasting = { createdAt: string; expiresAt: string };

/** How long the person has, as the server set it: the model says it aloud, so it is not a number written here. */
const within = (proposal: Lasting): string => {
  const minutes = Math.round((Date.parse(proposal.expiresAt) - Date.parse(proposal.createdAt)) / 60_000);
  return `within ${minutes} minutes`;
};

/** What the model reads back: the card is up, and nothing happened. */
export const shown = (proposal: Lasting): string =>
  `Shown to the person as a card. Nothing has changed: it happens only if they press Apply, ${within(proposal)}.`;

/** A report is saved from its editor, never from the card: there is no Apply to name. */
export const SHOWN_FOR_THE_EDITOR =
  "Shown to the person as a card. Nothing is saved: they open it in the report editor and save it there.";

/** What an outside client reads back: the change waits for its person inside noddo, at the link. */
export const waitingInNoddo = (proposal: Lasting): string =>
  `Nothing has changed. Give the person the link: the change happens only if they open it in noddo and apply it there, ${within(proposal)}.`;

/** The card the panel draws: keys and values, worded in the reader's language when drawn. */
export const cardOf = (preview: ProposalPreview) => ({
  title: preview.title,
  changes: preview.changes,
  ...(preview.from ? { from: preview.from } : {}),
  warnings: preview.warnings ?? [],
  ...(preview.notes?.length ? { notes: preview.notes } : {}),
  ...(preview.done ? { done: preview.done } : {}),
});

/**
 * A propose tool: computes the card's preview, stores the proposal, and answers with it. It never writes — the person
 * applies the proposal in noddo, through the domain's own endpoint. Java stamps the door the call came through; an
 * outside client gets the English words and the link to the page where its person applies it.
 */
export const proposing = <A extends Record<string, unknown>>(
  kind: ProposalKind<A>,
  meta: {
    description: string;
    inputSchema: InputSchema;
    health: HealthCarry;
    /** Why these arguments are not drafted at all; asked when the model proposes, never when the person applies. */
    refuse?: (args: A) => Promise<OperationError | null>;
  },
): Operation<A> => ({
  name: kind.operation,
  description: meta.description,
  kind: "propose",
  doors: ["panel", "mcp"],
  health: meta.health,
  inputSchema: meta.inputSchema,
  handler: async (args) => {
    const refusal = await meta.refuse?.(args);
    if (refusal) return refusal;
    const preview = await kind.preview(args);
    if (preview.blocked) {
      return { error: { code: "CANNOT_APPLY", message: preview.blocked } };
    }
    const proposal = await hrisApiProposalsService.propose(kind.operation, args, preview);
    const summary = summaryInEnglish(preview);
    if (proposal.origin !== "assistant") {
      return { proposal: { id: proposal.id, link: proposal.link, expiresAt: proposal.expiresAt, summary }, note: waitingInNoddo(proposal) };
    }
    const edit = kind.edit ? await kind.edit(args) : null;
    return {
      proposal: { id: proposal.id, summary, card: cardOf(preview), expiresAt: proposal.expiresAt, ...(edit ? { edit } : {}) },
      note: edit?.kind === "report" ? SHOWN_FOR_THE_EDITOR : shown(proposal),
    };
  },
});
