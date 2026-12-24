import { EVERYONE_AUDIENCE, type HubAudience, type PostEdit, type PostWrite } from "@/models/hub";
import { dateToISO } from "@/lib/date";
import { EMPTY_DOC, isEmptyDoc, parseDoc, serializeDoc } from "../../document/doc";

/** What the post editor holds while the author writes. Posts have no type. */
export type PostDraft = {
  title: string;
  body: string;
  coverFileId: string | null;
  audience: HubAudience;
  pinned: boolean;
  notifyPeople: boolean;
};

export const emptyPostDraft = (): PostDraft => ({
  title: "",
  body: serializeDoc(EMPTY_DOC),
  coverFileId: null,
  audience: EVERYONE_AUDIENCE,
  pinned: false,
  notifyPeople: false,
});

export const draftFromEdit = (post: PostEdit): PostDraft => ({
  title: post.title,
  body: post.body,
  coverFileId: post.coverFileId,
  audience: post.audience,
  pinned: post.pinned,
  notifyPeople: post.notifyPeople,
});

/** `showOnHome` is stored but not offered yet: always false. */
export const toPostWrite = (draft: PostDraft, version: number | null): PostWrite => ({
  title: draft.title.trim(),
  body: draft.body,
  coverFileId: draft.coverFileId,
  audience: draft.audience,
  pinned: draft.pinned,
  showOnHome: false,
  notifyPeople: draft.notifyPeople,
  version,
});

export type PostErrors = { title?: "required"; publishAt?: "required" | "past" };

/** The one rule: a title — on Publish, Schedule and Save draft alike. */
export const validatePost = (draft: PostDraft): PostErrors => (draft.title.trim() ? {} : { title: "required" });

/** A schedule needs a date and a time in the future. */
export const validateSchedule = (date: string, time: string, now: Date = new Date()): PostErrors["publishAt"] | undefined => {
  if (!date || !/^\d{2}:\d{2}$/.test(time)) return "required";
  return new Date(`${date}T${time}:00`).getTime() <= now.getTime() ? "past" : undefined;
};

/** What Schedule opens on: the time the post already has while it is ahead, or tomorrow at nine. */
export const scheduleStart = (publishAt: string | null, now: Date = new Date()): { date: string; time: string } => {
  const set = publishAt ? new Date(publishAt) : null;
  if (set && set.getTime() > now.getTime()) {
    const two = (n: number) => String(n).padStart(2, "0");
    return { date: dateToISO(set), time: `${two(set.getHours())}:${two(set.getMinutes())}` };
  }
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return { date: dateToISO(tomorrow), time: "09:00" };
};

/** The moment to send: the author's local date and time, as an instant with its offset. */
export const publishAtOf = (date: string, time: string): string => new Date(`${date}T${time}:00`).toISOString();

/** Typed text, a title, a cover — anything the author would lose by closing. */
export const isPostDirty = (draft: PostDraft, initial: PostDraft): boolean =>
  JSON.stringify({ ...draft, body: isEmptyDoc(parseDoc(draft.body)) ? "" : draft.body }) !==
  JSON.stringify({ ...initial, body: isEmptyDoc(parseDoc(initial.body)) ? "" : initial.body });
