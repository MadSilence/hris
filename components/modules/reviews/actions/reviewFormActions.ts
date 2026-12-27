"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { hrisApiReviewsService } from "@/api/modules/reviews/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type { ReviewForm, ReviewFormWrite } from "@/models/reviews";

export async function saveReviewFormAction(input: { id: string | null; body: ReviewFormWrite }): Promise<ActionResult<ReviewForm>> {
  return runAction("saveReviewFormAction", () => hrisApiReviewsService.saveForm(input.id, input.body));
}
export async function duplicateReviewFormAction(id: string): Promise<ActionResult<ReviewForm>> {
  return runAction("duplicateReviewFormAction", () => hrisApiReviewsService.duplicateForm(id));
}
export async function archiveReviewFormAction(id: string): Promise<ActionResult<void>> {
  return runAction("archiveReviewFormAction", () => hrisApiReviewsService.archiveForm(id));
}
export async function unarchiveReviewFormAction(id: string): Promise<ActionResult<void>> {
  return runAction("unarchiveReviewFormAction", () => hrisApiReviewsService.unarchiveForm(id));
}
export async function deleteReviewFormAction(id: string): Promise<ActionResult<void>> {
  return runAction("deleteReviewFormAction", () => hrisApiReviewsService.deleteForm(id));
}
