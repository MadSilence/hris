import type { ReportDefinition } from "@/api/modules/reports/dto";
import type { Words } from "@/models/proposals/proposalWords";

export type ProposalStatus = "PROPOSED" | "APPLYING" | "APPLIED" | "FAILED" | "DISMISSED" | "EXPIRED" | "STALE";

/** A proposal as Java keeps it: the operation, its arguments, and the preview the person was shown. */
export type ProposalDTO = {
  id: string;
  origin: string;
  clientName: string | null;
  operation: string;
  args: Record<string, unknown>;
  preview: ProposalPreview;
  status: ProposalStatus;
  result: unknown;
  errorCode: string | null;
  createdAt: string;
  expiresAt: string;
  link: string;
};

/**
 * One row of a card: who or what, from what, to what. `person` makes it a person's row, with their picture; `country`
 * puts that country's flag before the new value, and `face` the picture of the person the new value names.
 */
export type ProposalChange = { name: Words; from: Words; to: Words; person?: { avatarUrl: string | null }; country?: string; face?: { avatarUrl: string | null } };

/** What else the change does, with nothing wrong about it: a warning is its own list. */
export type ProposalNote = { about: "people" | "calendar"; text: Words };

/**
 * What the card shows and what applying re-checks. `fingerprint` is the state the preview was computed from; when it
 * differs at Apply, the world moved and the proposal is stale.
 */
export type ProposalPreview = {
  /** How many people it touches, said to the model: a long list it counts itself comes out wrong. */
  people?: number;
  title: Words;
  changes: ProposalChange[];
  from?: Words;
  warnings?: Words[];
  notes?: ProposalNote[];
  /** The line the card becomes once applied; without it, the title says what was applied. */
  done?: Words;
  /**
   * Set when the person may not apply it at all. Never stored or drawn: the model reads it as the tool's refusal, in
   * English, and says it in the person's words.
   */
  blocked?: string;
  fingerprint: string;
};

/**
 * How a drafted card can be changed before it is applied: the request opened in the request window with the draft's
 * values, the person's profile, the comment a decision carries — typed into the card itself — or a report opened in
 * the report editor, unsaved, where Save report is its first write.
 */
export type ProposalEdit =
  | {
      kind: "timeOffRequest";
      personId: string;
      personName: string | null;
      assignmentId: string;
      startDate: string;
      endDate: string;
      startPart?: string;
      endPart?: string;
      fromHour?: number;
      toHour?: number;
      reason?: string;
    }
  | { kind: "profile"; personId: string }
  | { kind: "comment"; text: string }
  /** `conversationId`: the chat it was drafted in, which the editor's noddo AI goes on with. */
  | { kind: "report"; name: string; definition: ReportDefinition; conversationId?: string | null };

/** People an applied proposal left as they were, by the code that says why: `result.refused`. */
export type ProposalRefusal = { code: string; names: string[] };

export const refusalsOf = (result: unknown): ProposalRefusal[] => {
  const refused = (result as { refused?: unknown } | null)?.refused;
  return Array.isArray(refused) ? (refused as ProposalRefusal[]) : [];
};

/** What the person adds at Apply, beside the stored arguments. */
export type ApplyInput = { comment?: string };
