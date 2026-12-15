import type { FilterDTO } from "@/models/user/fields";
import type { FormAudience, FormPerson, SendRequest } from "@/models/forms";

/** What the Send window holds while it is open. `dueOn` is an ISO day or empty. */
export type SendDraft = {
  everyone: boolean;
  userIds: string[];
  filters: FilterDTO[];
  dueOn: string;
  message: string;
  anonymous: boolean;
};

/** The server's own limit: a longer message is refused, so the window says so first. */
export const MESSAGE_MAX = 2000;

export const emptyDraft = (person?: Pick<FormPerson, "id"> | null): SendDraft => ({
  everyone: false,
  userIds: person ? [person.id] : [],
  filters: [],
  dueOn: "",
  message: "",
  anonymous: false,
});

/** Whether two drafts would send the same thing: what the window asks about before it closes. */
export const sameSendDraft = (a: SendDraft, b: SendDraft): boolean =>
  a.everyone === b.everyone &&
  a.anonymous === b.anonymous &&
  a.dueOn === b.dueOn &&
  a.message.trim() === b.message.trim() &&
  a.userIds.length === b.userIds.length &&
  a.userIds.every((id, i) => id === b.userIds[i]) &&
  JSON.stringify(a.filters) === JSON.stringify(b.filters);

export const hasAudience = (d: Pick<SendDraft, "everyone" | "userIds" | "filters">): boolean =>
  d.everyone || d.userIds.length > 0 || d.filters.length > 0;

/**
 * Everyone stands alone: the server reads `everyone` and ignores the rest, so people and a filter chosen beside it would
 * be shown and then silently dropped. `label` is what the filter chips said, kept for the Sent row.
 */
export const audienceOf = (d: Pick<SendDraft, "everyone" | "userIds" | "filters">, label: string | null): FormAudience =>
  d.everyone
    ? { everyone: true, userIds: [], filters: [], label: null }
    : { everyone: false, userIds: d.userIds, filters: d.filters, label: d.filters.length > 0 && label ? label : null };

export const buildSendRequest = (d: SendDraft, label: string | null): SendRequest => {
  const message = d.message.trim();
  return {
    to: audienceOf(d, label),
    dueOn: d.dueOn || null,
    message: message.length > 0 ? message : null,
    anonymous: d.anonymous,
  };
};

export type SendProblem = "nobody" | "pastDue" | "messageTooLong";

/** What keeps Send from going, checked before the server is asked. `today` is an ISO day. */
export const sendProblem = (d: SendDraft, today: string): SendProblem | null => {
  if (!hasAudience(d)) return "nobody";
  if (d.dueOn && d.dueOn < today) return "pastDue";
  if (d.message.trim().length > MESSAGE_MAX) return "messageTooLong";
  return null;
};

/** The filter chips' words as one label: "Berlin, Engineering". Empty words (still loading) are left out. */
export const filterLabel = (words: (string | null | undefined)[]): string | null => {
  const parts = words.map((w) => (w ?? "").trim()).filter((w) => w.length > 0 && w !== "…");
  return parts.length > 0 ? parts.join(", ") : null;
};

/** A person's first name for a toast, from the full name the server sends. */
export const firstNameOf = (person: Pick<FormPerson, "name"> | null | undefined): string | null => {
  const first = (person?.name ?? "").trim().split(/\s+/)[0];
  return first ? first : null;
};
