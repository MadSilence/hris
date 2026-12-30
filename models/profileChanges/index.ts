import type { PersonRefDTO } from "@/models/user/fields";

/** One field's change by the person themselves: what waits for approval or, to its author, what was declined. */
export type ProfileChange = {
  id: string;
  /** The field's key, as in `fieldAccess`: `attr:<id>` or `sys:<name>`. */
  field: string;
  label: string;
  type: string;
  sectionKey: string | null;
  status: "WAITING" | "DECLINED";
  /** The new value as the profile gives a stored one; null when the change empties the field, and once declined. */
  value: unknown;
  empties: boolean;
  askedAt: string;
  mayDecide: boolean;
  decidedBy: string | null;
  comment: string | null;
};

/** What one person saved together, for whoever decides on it: one card on Home. */
export type ProfileChangeCard = {
  id: string;
  person: PersonRefDTO;
  firstName: string;
  askedAt: string;
  /** How the fields are called together inside a sentence: "bank details". */
  what: string;
  bank: boolean;
  fields: {
    id: string;
    label: string;
    systemKey: string | null;
    type: string;
    value: unknown;
    /** The last characters of a number no card shows whole; `value` is then null. */
    ending: string | null;
    empties: boolean;
  }[];
};

/** A line of the request window; the bank details are one line of several fields. */
export type DetailsChoice = { fields: string[]; label: string; section: string | null; emptyFor: number };

export type DetailsChoices = { choices: DetailsChoice[]; people: number };

export type DetailsRequestPayload = { userIds: string[]; fields: string[]; dueDate: string | null; note: string | null };

export type DetailsRequestResult = {
  asked: string[];
  skipped: { userId: string; reason: "NOT_FOUND" | "NO_ACCOUNT" | "NOTHING_TO_ASK" | "ALREADY_ASKED" }[];
};

export type AskedDetail = {
  field: string;
  label: string;
  sectionLabel: string | null;
  sectionKey: string | null;
  /** Holds a value, or one that waits for approval. */
  filled: boolean;
  asks: boolean;
};

/** A request the reader still has to answer. */
export type DetailsRequest = { taskId: string; dueDate: string | null; note: string | null; fields: AskedDetail[] };

/** One's own Personal info with the window of what was asked for open. */
export const fillInDetailsHref = (userId: string) => `/organization/people/${userId}/personal?fill=1`;

/** As many people as one request takes. */
export const DETAILS_REQUEST_MAX_PEOPLE = 200;
