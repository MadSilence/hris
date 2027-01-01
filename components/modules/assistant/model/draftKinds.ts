import type { AgentDraft, AnswerBlock, DocumentDraft, FlowDraft, FormDraft, HubDraft, PolicyDraft, RoleDraft, TemplateDraft } from "./types";

/** What each draft carries. A draft is stored nowhere: its card opens it in an editor, filled in. */
export type Drafts = {
  agent: AgentDraft;
  flowDraft: FlowDraft;
  formDraft: FormDraft;
  templateDraft: TemplateDraft;
  hubDraft: HubDraft;
  policyDraft: PolicyDraft;
  roleDraft: RoleDraft;
  documentDraft: DocumentDraft;
};

export type DraftKind = keyof Drafts;

/** A draft on its way to the chat, named by its kind. */
export type DraftEvent = { [K in DraftKind]: { type: "draft"; kind: K; draft: Drafts[K] } }[DraftKind];

/** The sentences the product says over a drafted card, whatever the model wrote. */
export type IntroWord = "agentIntro" | "flowIntro" | "formIntro" | "templateIntro" | "hubIntro" | "policyIntro" | "roleIntro" | "documentIntro";

type Card<K extends DraftKind> = Extract<AnswerBlock, { kind: K }>;

/** Each kind's card in the answer. The server's readers are keyed by the same kinds, so neither side can miss one. */
const CARDS: { [K in DraftKind]: (id: string, draft: Drafts[K]) => Card<K> } = {
  agent: (id, agent) => ({ kind: "agent", id, version: 1, state: "draft", agent }),
  flowDraft: (id, flow) => ({ kind: "flowDraft", id, state: "draft", ...flow }),
  formDraft: (id, form) => ({ kind: "formDraft", id, state: "draft", form }),
  templateDraft: (id, template) => ({ kind: "templateDraft", id, state: "draft", template }),
  hubDraft: (id, draft) => ({ kind: "hubDraft", id, state: "draft", draft }),
  policyDraft: (id, draft) => ({ kind: "policyDraft", id, state: "draft", draft }),
  roleDraft: (id, draft) => ({ kind: "roleDraft", id, state: "draft", draft }),
  documentDraft: (id, draft) => ({ kind: "documentDraft", id, state: "draft", draft }),
};

export const draftCard = <K extends DraftKind>(id: string, event: { kind: K; draft: Drafts[K] }): Card<K> =>
  CARDS[event.kind](id, event.draft);

/** The sentence of each drafted card, the first kind present speaking for an answer with several. */
const INTROS: Record<DraftKind, IntroWord> = {
  agent: "agentIntro",
  flowDraft: "flowIntro",
  formDraft: "formIntro",
  templateDraft: "templateIntro",
  hubDraft: "hubIntro",
  policyDraft: "policyIntro",
  roleDraft: "roleIntro",
  documentDraft: "documentIntro",
};

export const introOf = (cards: readonly AnswerBlock[]): IntroWord | null => {
  const kind = (Object.keys(INTROS) as (keyof typeof INTROS)[]).find((k) => cards.some((c) => c.kind === k));
  return kind ? INTROS[kind] : null;
};
