import type { TemplateEditEvent } from "@/api/modules/operations/propose/draftDocumentTemplate";
import type { ProposalEdit } from "@/api/modules/proposals/dto";
import type { DataBlock } from "./blocks";
import type { DraftEvent } from "./draftKinds";

/** Why an answer ended before the model finished it — the panel says each in its own words. */
export type StopReason = "refusal" | "cutOff" | "repeated" | "rounds" | "turnSpent" | "signedOut" | "unavailable";

/** A card the assistant prepared; nothing happens until the person applies it. */
export type ProposalEvent = {
  id: string;
  tool: string;
  summary: unknown;
  /** When the server stops holding it: the card then offers to ask again. */
  expiresAt?: string;
  decision?: "APPROVE" | "REJECT";
  edit?: ProposalEdit;
};

/** What the server's loop writes and the browser reads, one JSON object a line. */
export type ChatEvent =
  | { type: "conversation"; id: string }
  | { type: "working"; tool: string }
  | { type: "text"; text: string }
  | { type: "blocks"; blocks: DataBlock[] }
  /** What the answer could not check, in one plain line under it. */
  | { type: "partial"; text: string }
  | { type: "proposal"; proposal: ProposalEvent }
  | DraftEvent
  /** Changes to the template open in the editor: nothing is in its text until the person keeps them there. */
  | { type: "templateEdit"; edit: TemplateEditEvent }
  | { type: "stopped"; reason: StopReason }
  | { type: "refused"; code: string; params?: string[] }
  | { type: "failed"; requestId?: string }
  | { type: "done" };
