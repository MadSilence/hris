/**
 * A chat with noddo, as the panel and the Chat screen draw it. The answers' text is the assistant's own output — data,
 * never a catalogue string; everything the product says around it is.
 */

/** The tab a chat started on: the icon in every list of chats, and the Chat screen's grouping. */
export type ChatOrigin =
  | "chat"
  | "home"
  | "people"
  | "profile"
  | "calendar"
  | "attendance"
  | "salary"
  | "documents"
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

/** A change drafted for a few rows: who, from what, to what. */
export type DraftChange = { name: string; from: string; to: string };

/** What an agent drafted in the chat watches and says — the rows of its card. */
export type AgentDraft = {
  name: string;
  watches: string;
  tellsWhen: string;
  /** Where it tells its person; Inbox unless the request named another. */
  tellsIn: AgentChannel[];
};

export type AgentChannel = "inbox" | "email" | "chat";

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
      from: string;
      state: "draft" | "applied" | "dismissed" | "failed";
      /** A change the server holds as a proposal: Apply applies it there, as the person. */
      proposalId?: string;
      /** The sentence of a failed apply, from the error catalogue. */
      failure?: string;
    }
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
  /** What an agent would say right now; nothing was sent to anyone. */
  | { kind: "testRun"; agentName: string; text: string; people: AnswerPerson[] }
  /** The person may not see what was asked; never shows or hints at it. */
  | { kind: "noAccess"; text: string }
  /** noddo cannot do it; says where the person can. */
  | { kind: "cannotDo"; text: string; link?: { label: string; href: string } }
  /** The calm failure: the question is kept, Try again. */
  | { kind: "error" }
  /** The assistant is not connected yet in this environment. */
  | { kind: "notConnected" };

export type AttachedFile = { name: string; size: number; type: string };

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
  | { kind: "selection"; origin: ChatOrigin; count: number; noun: SelectionNoun }
  | { kind: "named"; origin: ChatOrigin; name: string };

/** The noun of a list that has a selection bar — "3 people selected", "2 documents selected". */
export type SelectionNoun = "people" | "documents" | "tasks" | "salaries";
