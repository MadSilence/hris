import type { HubDraftBlock } from "@/api/modules/operations/propose/draftHub";
import { draftHandoff } from "@/lib/draftHandoff";
import { hubBodyOf } from "../../document/fromBlocks";
import { emptyPostDraft, type PostDraft } from "./postDraft";

type DraftedPost = { title: string; blocks: HubDraftBlock[] };

const handoff = draftHandoff<DraftedPost>("noddo.hub.post.", (value): value is DraftedPost => {
  const { title, blocks } = (value ?? {}) as Partial<DraftedPost>;
  return typeof title === "string" && Array.isArray(blocks);
});

/** The address that opens a new post on a draft from the chat. */
export const postDraftHref = (draft: DraftedPost): string =>
  `/hub/manage/posts?new=1&draft=${encodeURIComponent(handoff.save(draft))}`;

/** The post the editor starts with: the drafted words, everything else as in any new post. */
export const takePostDraft = (id: string): PostDraft | null => {
  const draft = handoff.take(id);
  return draft && { ...emptyPostDraft(), title: draft.title, body: hubBodyOf(draft.blocks) };
};
