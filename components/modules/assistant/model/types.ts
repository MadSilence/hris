/**
 * A chat with noddo, as the panel and the Chat screen draw it. The answers' text is the assistant's own output — data,
 * never a catalogue string; everything the product says around it is.
 */

/** The tab a chat started on: the icon in every list of chats, and the Chat screen's grouping. */
import type { DataBlock } from "./blocks";
import type { ProposalChange, ProposalEdit, ProposalNote, ProposalRefusal } from "@/api/modules/proposals/dto";
import type { Words } from "@/models/proposals/proposalWords";
import type { FlowDraftCard } from "@/api/modules/operations/propose/draftAutomation";
import type { DocumentDraftCard } from "@/api/modules/operations/propose/draftDocumentTemplate";
import type { FormDraftCard } from "@/api/modules/operations/propose/draftForm";
import type { HubDraftCard } from "@/api/modules/operations/propose/draftHub";
import type { RoleDraft as DraftedRole } from "@/api/modules/operations/propose/draftRole";
import type { PolicyDraftCard } from "@/api/modules/operations/propose/draftPolicy";
import type { TemplateDraftCard } from "@/api/modules/operations/propose/draftTemplate";

export type ChatOrigin =
  | "chat"
  | "home"
  | "people"
  | "profile"
  | "calendar"
  | "attendance"
  | "salary"
  | "documents"
  | "forms"
  | "hub"
  | "lifecycle"
  | "reviews"
  | "reports"
  | "agents"
  | "tasks"
  | "inbox"
  | "settings";

/** A person as a row of an answer: photo, name, a policy dot with what, and when. */
export type AnswerPerson = {
  name: string;
  avatarUrl?: string | null;
  /** "Annual leave". */
  what?: string | null;
  /** A leave colour's name for the dot beside `what`. */
  dot?: string | null;
  /** "Mon 7 – Fri 11 Dec". */
  when?: string | null;
};

/** Where a drafted message lands. */
export type DraftChannel = "inbox" | "email";

/** A row of a change card. A proposal's rows are keys the reader's catalogue words; a drafted one's are text. */
export type DraftChange = ProposalChange;

/** What an agent drafted in the chat watches and says — the rows of its card. */
export type AgentDraft = {
  name: string;
  watches: string;
  tellsWhen: string;
  /** Where it tells its person; Inbox unless the request named another. */
  tellsIn: AgentChannel[];
};

export type AgentChannel = "inbox" | "email" | "chat";

/** A flow drafted in the chat: its name, trigger and steps. */
export type FlowDraft = FlowDraftCard;

/** A form drafted in the chat: its name, category and questions, each with its id already. */
export type FormDraft = FormDraftCard;

/** An onboarding or offboarding template drafted in the chat: its tasks, their days and who does them. */
export type TemplateDraft = TemplateDraftCard;

/** A hub post or handbook page drafted in the chat, as simple blocks. */
export type HubDraft = HubDraftCard;

/** A document template drafted in the chat: its text and who signs. */
export type DocumentDraft = DocumentDraftCard;

/** A leave policy drafted in the chat, with how it compares with the law. */
export type PolicyDraft = PolicyDraftCard;

/** A role drafted in the chat, with what it gives. */
export type RoleDraft = DraftedRole;

export type AnswerBlock =
  | { kind: "text"; text: string }
  | { kind: "people"; people: AnswerPerson[] }
  /** "Open in Calendar" — the place the answer lives. */
  | { kind: "link"; label: string; href: string }
  /** A message drafted for one person; nothing happens until Send. */
  | {
      kind: "draft";
      id: string;
      to: string;
      channel: DraftChannel;
      text: string;
      state: "draft" | "sent";
      /** HH:mm, once sent. */
      sentAt?: string;
    }
  /** A change drafted for selected rows; nothing changes until Apply. */
  | {
      kind: "change";
      id: string;
      changes: DraftChange[];
      from: Words;
      state: "draft" | "applied" | "dismissed" | "failed";
      /** A change the server holds as a proposal: Apply applies it there, as the person. */
      proposalId?: string;
      /** Until when the server holds it; a card from before this was sent is past it. */
      expiresAt?: string;
      /** The sentence of a failed apply, from the error catalogue. */
      failure?: string;
      /** The card's own title and warnings, as the proposal described them. */
      title?: Words;
      warnings?: Words[];
      notes?: ProposalNote[];
      /** The line the card becomes once applied. */
      done?: Words;
      /** What the main button does: send a request, decide one, save a report, or apply a change. */
      verb?: ChangeVerb;
      /** HH:mm, once applied. */
      appliedAt?: string;
      /** How the draft can be changed before it is applied; no Edit without it. */
      edit?: ProposalEdit;
      /** Once a request is sent: the approver it went to, when one is known. */
      sentTo?: string | null;
      /** People left as they were by an applied change, by the code that says why. */
      refused?: ProposalRefusal[];
      /** HH:mm, once a drafted report was opened in its editor — the card then only opens it again. */
      openedAt?: string;
    }
  /** Facts drawn from what the tools returned. */
  | { kind: "data"; block: DataBlock }
  /** What the answer could not check, in one plain line under it. */
  | { kind: "partial"; text: string }
  /** A question refused for a limit: when the person can ask again. */
  | { kind: "limit"; code: string; params?: string[] }
  /** An agent drafted from what the person said; nothing runs until Turn on. */
  | {
      kind: "agent";
      id: string;
      agent: AgentDraft;
      /** `superseded` folds into one line once a newer version follows; `on` becomes the short record. */
      state: "draft" | "superseded" | "on";
      /** Rows changed since the previous version — tinted. */
      changed?: (keyof Omit<AgentDraft, "name">)[];
      version: number;
      /** Once on: the agent it became. */
      agentId?: string;
    }
  /** A flow drafted from what the person said; it is created, switched off, only by Open in editor. */
  | {
      kind: "flowDraft";
      id: string;
      name: string;
      definition: FlowDraft["definition"];
      /** `opened`: created and opened in its editor; whether it is on is read from the flow itself. */
      state: "draft" | "dismissed" | "opened" | "failed";
      /** The chat it was drafted in, which the editor's noddo AI goes on with. */
      conversationId?: string | null;
      automationId?: string;
      failure?: string;
    }
  /** A form drafted from what the person said; it is created only when it is saved in the form editor. */
  | {
      kind: "formDraft";
      id: string;
      form: FormDraft;
      /** Whether it was saved happens on another page: the card cannot know, so it stays a draft until dismissed. */
      state: "draft" | "dismissed";
    }
  /** A Lifecycle template drafted from what the person said; it is created only by Open in editor. */
  | {
      kind: "templateDraft";
      id: string;
      template: TemplateDraft;
      state: "draft" | "dismissed" | "opened" | "failed";
      /** Once opened: the template it became. */
      templateId?: string;
      failure?: string;
    }
  /** A document template drafted from what the person said; it is created only by Open in editor. */
  | {
      kind: "documentDraft";
      id: string;
      draft: DocumentDraft;
      state: "draft" | "dismissed" | "opened" | "failed";
      /** Once opened: the template it became. */
      templateId?: string;
      failure?: string;
    }
  /** A hub post or handbook page drafted from what the person said; only they publish it, in the hub's own editor. */
  | {
      kind: "hubDraft";
      id: string;
      draft: HubDraft;
      state: "draft" | "dismissed";
      /** The unpublished page opening it made; a post is stored only from its editor. */
      pageId?: string;
      failure?: string;
    }
  /** A leave policy drafted from what the person said; it is stored only when it is saved in the policy window. */
  | { kind: "policyDraft"; id: string; draft: PolicyDraft; state: "draft" | "dismissed" }
  /** A role drafted from what the person said; it is stored only when it is saved on the new role's page. */
  | { kind: "roleDraft"; id: string; draft: RoleDraft; state: "draft" | "dismissed" }
  /** What an agent would say right now; nothing was sent to anyone. */
  | { kind: "testRun"; agentName: string; text: string; people: AnswerPerson[] }
  /** The person may not see what was asked; never shows or hints at it. */
  | { kind: "noAccess"; text: string }
  /** noddo cannot do it; says where the person can. */
  | { kind: "cannotDo"; text: string; link?: { label: string; href: string } }
  /** The calm failure: the question is kept, Try again. */
  | { kind: "error" }
  /**
   * The answer ended before it was whole: it broke, or the person stopped it. `fileGone`: the question's file was read
   * in the browser and is no longer held, so asking again needs it attached again.
   */
  | { kind: "unfinished"; why: "failed" | "stopped" | "fileGone" }
  /** The assistant is not connected yet in this environment. */
  | { kind: "notConnected" };

export type ChangeVerb = "send" | "approve" | "decline" | "save" | "apply";

/**
 * A file in the field or a sent message. Its text rides with the question only; a file the browser cannot read as
 * text says why on its chip, and noddo says so in its answer.
 */
export type AttachedFile = { name: string; size: number; type: string; text?: string; unreadable?: "type" | "size" | "empty" };

export type ChatMessage =
  | { id: string; role: "me"; text: string; files?: AttachedFile[]; at: string }
  | { id: string; role: "noddo"; blocks: AnswerBlock[]; at: string; question: string }
  /** The person moved to another page with the panel open: "Now on Agents & flows". */
  | { id: string; role: "move"; page: string; at: string };

export type Chat = {
  id: string;
  /** The person's own words or the first question, renamed in place. */
  title: string;
  origin: ChatOrigin;
  createdAt: string;
  updatedAt: string;
  pinned: boolean;
  folderId: string | null;
  messages: ChatMessage[];
  /** The conversation the server keeps for the model; null until the first answer, and for a preview chat. */
  serverId?: string | null;
};

export type ChatFolder = { id: string; name: string };

/** What the field's chip says noddo is looking at. */
export type ChatContext =
  | { kind: "page"; origin: ChatOrigin; page: string; count?: number | null }
  | { kind: "selection"; origin: ChatOrigin; count: number; noun: SelectionNoun; ids?: string[] }
  /** `templateId`: a document template open in its editor, whose text noddo AI may change. */
  | { kind: "named"; origin: ChatOrigin; name: string; templateId?: string };

/** The noun of a list that has a selection bar — "3 people selected", "2 documents selected". */
export type SelectionNoun = "people" | "documents" | "tasks" | "salaries";
