"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { hrisApiHubService } from "@/api/modules/hub/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type {
  AgreeResult,
  Created,
  DraftSaved,
  DraftWrite,
  FileUploaded,
  HubSettings,
  HubSettingsWrite,
  MoveRequest,
  PagePropsSaved,
  PagePropsWrite,
  PostWrite,
  Published,
  ReorderRequest,
  SavedType,
  SectionDeleteRequest,
  SectionWrite,
} from "@/models/hub";

// ── the reader ──
export async function agreeToPageAction(input: { pageId: string; revisionId: string }): Promise<ActionResult<AgreeResult>> {
  return runAction("agreeToPageAction", () => hrisApiHubService.agree(input.pageId, input.revisionId));
}
export async function saveHubItemAction(input: { type: SavedType; id: string }): Promise<ActionResult<void>> {
  return runAction("saveHubItemAction", () => hrisApiHubService.save(input.type, input.id));
}
export async function unsaveHubItemAction(input: { type: SavedType; id: string }): Promise<ActionResult<void>> {
  return runAction("unsaveHubItemAction", () => hrisApiHubService.unsave(input.type, input.id));
}

// ── posts ──
export async function saveHubPostAction(input: {
  id: string | null;
  write: PostWrite;
}): Promise<ActionResult<{ id: string; version: number | null }>> {
  return runAction("saveHubPostAction", () => hrisApiHubService.savePost(input));
}
export async function publishHubPostAction(id: string): Promise<ActionResult<void>> {
  return runAction("publishHubPostAction", () => hrisApiHubService.publishPost(id));
}
export async function scheduleHubPostAction(input: { id: string; publishAt: string }): Promise<ActionResult<void>> {
  return runAction("scheduleHubPostAction", () => hrisApiHubService.schedulePost(input.id, input.publishAt));
}
export async function cancelHubPostScheduleAction(id: string): Promise<ActionResult<void>> {
  return runAction("cancelHubPostScheduleAction", () => hrisApiHubService.cancelSchedule(id));
}
export async function pinHubPostAction(id: string): Promise<ActionResult<{ replacedPostId: string | null }>> {
  return runAction("pinHubPostAction", () => hrisApiHubService.pinPost(id));
}
export async function unpinHubPostAction(id: string): Promise<ActionResult<void>> {
  return runAction("unpinHubPostAction", () => hrisApiHubService.unpinPost(id));
}
export async function duplicateHubPostAction(id: string): Promise<ActionResult<Created>> {
  return runAction("duplicateHubPostAction", () => hrisApiHubService.duplicatePost(id));
}
export async function deleteHubPostAction(id: string): Promise<ActionResult<void>> {
  return runAction("deleteHubPostAction", () => hrisApiHubService.deletePost(id));
}

// ── sections ──
export async function createHubSectionAction(write: SectionWrite): Promise<ActionResult<Created>> {
  return runAction("createHubSectionAction", () => hrisApiHubService.createSection(write));
}
export async function updateHubSectionAction(input: { id: string; write: SectionWrite }): Promise<ActionResult<void>> {
  return runAction("updateHubSectionAction", () => hrisApiHubService.updateSection(input.id, input.write));
}
export async function reorderHubSectionsAction(request: ReorderRequest): Promise<ActionResult<void>> {
  return runAction("reorderHubSectionsAction", () => hrisApiHubService.reorderSections(request));
}
export async function deleteHubSectionAction(input: { id: string; request: SectionDeleteRequest }): Promise<ActionResult<void>> {
  return runAction("deleteHubSectionAction", () => hrisApiHubService.deleteSection(input.id, input.request));
}

// ── pages ──
export async function createHubPageAction(sectionId: string | null): Promise<ActionResult<Created>> {
  return runAction("createHubPageAction", () => hrisApiHubService.createPage({ sectionId }));
}
export async function createHubPageFromDraftAction(input: { sectionId: string; title: string; body: string }): Promise<ActionResult<Created>> {
  return runAction("createHubPageFromDraftAction", () => hrisApiHubService.createPageFrom(input));
}
export async function saveHubPageDraftAction(input: { id: string; write: DraftWrite }): Promise<ActionResult<DraftSaved>> {
  return runAction("saveHubPageDraftAction", () => hrisApiHubService.saveDraft(input.id, input.write));
}
export async function updateHubPagePropsAction(input: { id: string; write: PagePropsWrite }): Promise<ActionResult<PagePropsSaved>> {
  return runAction("updateHubPagePropsAction", () => hrisApiHubService.updatePageProps(input.id, input.write));
}
export async function discardHubPageDraftAction(id: string): Promise<ActionResult<DraftSaved>> {
  return runAction("discardHubPageDraftAction", () => hrisApiHubService.discardDraft(id));
}
export async function askHubPageAgainAction(input: { id: string; agreeBy: string | null }): Promise<ActionResult<Published>> {
  return runAction("askHubPageAgainAction", () => hrisApiHubService.askAgain(input.id, input.agreeBy));
}
export async function moveHubPageAction(input: { id: string; request: MoveRequest }): Promise<ActionResult<void>> {
  return runAction("moveHubPageAction", () => hrisApiHubService.movePage(input.id, input.request));
}
export async function reorderHubPagesAction(request: ReorderRequest): Promise<ActionResult<void>> {
  return runAction("reorderHubPagesAction", () => hrisApiHubService.reorderPages(request));
}
export async function duplicateHubPageAction(id: string): Promise<ActionResult<Created>> {
  return runAction("duplicateHubPageAction", () => hrisApiHubService.duplicatePage(id));
}
export async function deleteHubPageAction(id: string): Promise<ActionResult<void>> {
  return runAction("deleteHubPageAction", () => hrisApiHubService.deletePage(id));
}
/** Out of the trash or the archive; `sectionId` only for a page whose section was deleted. */
export async function restoreHubPageAction(input: { id: string; sectionId: string | null }): Promise<ActionResult<void>> {
  return runAction("restoreHubPageAction", () => hrisApiHubService.restorePage(input.id, input.sectionId));
}
export async function restoreHubPostAction(id: string): Promise<ActionResult<void>> {
  return runAction("restoreHubPostAction", () => hrisApiHubService.restorePost(id));
}
// ── files and settings ──
/** An image for a cover or a page (≤ 10 MB, png/jpeg/gif/webp — Java refuses the rest). Multipart, so FormData. */
export async function uploadHubFileAction(form: FormData): Promise<ActionResult<FileUploaded>> {
  return runAction("uploadHubFileAction", async () => {
    const file = form.get("file");
    if (!(file instanceof File)) throw new Error("No file was attached.");
    return hrisApiHubService.uploadFile(file);
  });
}
export async function updateHubSettingsAction(write: HubSettingsWrite): Promise<ActionResult<HubSettings>> {
  return runAction("updateHubSettingsAction", () => hrisApiHubService.updateSettings(write));
}
