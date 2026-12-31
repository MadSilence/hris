import type { DraftEvent, DraftKind, Drafts } from "@/components/modules/assistant/model/draftKinds";
import { flowDraftOf } from "@/api/modules/operations/propose/draftAutomation";
import { documentDraftOf } from "@/api/modules/operations/propose/draftDocumentTemplate";
import { formDraftOf } from "@/api/modules/operations/propose/draftForm";
import { hubDraftOf } from "@/api/modules/operations/propose/draftHub";
import { policyDraftOf } from "@/api/modules/operations/propose/draftPolicy";
import { roleDraftOf } from "@/api/modules/operations/propose/draftRole";
import { templateDraftOf } from "@/api/modules/operations/propose/draftTemplate";
import type { AgentCard } from "@/api/modules/operations/propose/draftAgent";

/** An agent a draft tool returned: drawn as its card, stored nowhere until the person turns it on. */
const agentOf = (value: unknown): AgentCard | null => {
  if (typeof value !== "object" || value === null || !("agent" in value)) return null;
  const a = (value as { agent?: Partial<AgentCard> }).agent;
  return a && typeof a.name === "string" && typeof a.watches === "string" && typeof a.tellsWhen === "string" && Array.isArray(a.tellsIn)
    ? { name: a.name, watches: a.watches, tellsWhen: a.tellsWhen, tellsIn: a.tellsIn }
    : null;
};

/** How each kind of draft is read out of a tool's result. */
const READERS: { [K in DraftKind]: (value: unknown) => Drafts[K] | null } = {
  agent: agentOf,
  flowDraft: flowDraftOf,
  formDraft: formDraftOf,
  templateDraft: templateDraftOf,
  hubDraft: hubDraftOf,
  policyDraft: policyDraftOf,
  roleDraft: roleDraftOf,
  documentDraft: documentDraftOf,
};

/** The drafts a tool's result holds, each a card of the answer. */
export const draftsIn = (value: unknown): DraftEvent[] =>
  (Object.keys(READERS) as DraftKind[]).flatMap((kind) => {
    const draft = READERS[kind](value);
    return draft ? [{ type: "draft", kind, draft } as DraftEvent] : [];
  });
