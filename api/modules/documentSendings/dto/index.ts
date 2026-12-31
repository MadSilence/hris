import type { AttributeType } from "@/models/attribute/AttributeType";
import type { FormAudience, FormPerson } from "@/models/forms";

/** Who a sending goes to: chosen the way a form's recipients are. */
export type SendingAudience = FormAudience;

/** A person as the sending names them. */
export type SendingPersonRef = FormPerson;

/** How many it reaches, and the first five hundred by name. */
export type SendingAudiencePreview = { count: number; people: SendingPersonRef[] };

/** A guest the template asks to sign: one name and email for every copy. */
export type SendingGuest = { key: string; name: string; email: string };

export type CreateSendingRequest = { templateId: string; title: string | null; audience: SendingAudience; guests: SendingGuest[] };

export type SendingStatus = "SENDING" | "SENT" | "CANCELLED";

/** One template sent to many people: every person has their own document and signing. */
export type DocumentSendingDTO = {
  id: string;
  templateId: string | null;
  title: string;
  status: SendingStatus;
  sentAt: string;
  sentBy: string | null;
  sentByName: string | null;
  expiresAt: string;
  to: "EVERYONE" | "PERSON" | "GROUP";
  /** The one person it went to. */
  person: SendingPersonRef | null;
  toLabel: string | null;
  /** Everybody chosen; `done` have been tried, `reached` have the document. */
  total: number;
  done: number;
  reached: number;
  signed: number;
  waiting: number;
  declined: number;
  expired: number;
  skipped: number;
  remindable: number;
  mayManage: boolean;
  /** The reader sent it, somebody was left out, and they have not cleared the notice. */
  noticeOpen: boolean;
};

export type SendingPersonState = "SENDING" | "WAITING" | "SIGNED" | "DECLINED" | "EXPIRED" | "CANCELLED" | "SKIPPED";

/** Why somebody was left out: an error code and its values. */
export type SendingSkip = { code: string; params: string[] };

export type SendingPersonRow = {
  id: string;
  person: SendingPersonRef | null;
  state: SendingPersonState;
  envelopeId: string | null;
  documentId: string | null;
  signedAt: string | null;
  remindedAt: string | null;
  remindable: boolean;
  skip: SendingSkip | null;
};

export type SendingPeopleShow = "ALL" | "NOT_SIGNED" | "SIGNED" | "SKIPPED";
export type SendingPeopleQuery = { q?: string; show: SendingPeopleShow; offset: number; size: number };
export type SendingPeoplePage = { rows: SendingPersonRow[]; total: number };

/** One of the template's fields for one person, and what the reader may do about it when it is empty. */
export type SendingFieldState = {
  key: string;
  /** Null for the system's own words, which the screen names. */
  name: string | null;
  state: "FILLED" | "EMPTY" | "HIDDEN" | "UNKNOWN";
  value: string | null;
  fill: "SAVES" | "ASKS" | "NOT_ALLOWED" | "ELSEWHERE" | null;
  type: AttributeType | null;
  options: { id: string; name: string }[];
};

/** Typed values by field key: a day as ISO, a choice by its id, several choices as a list. */
export type SendingValues = Record<string, unknown>;

/** A sending of the reader's that left somebody out, until they clear it. */
export type SendingNotDelivered = { sendingId: string; title: string; skipped: number; total: number; sentAt: string };

export type SendingListQuery = { q?: string; personIds?: string[]; categoryIds?: string[] };
