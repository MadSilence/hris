"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { draftReportForEditor, type ReportEditorDraft } from "@/api/modules/assistant";
import type { ReportDefinition } from "@/api/modules/reports/dto";

/** Drafts in the report editor through the assistant; the editor keeps the draft unsaved until its author saves it. */
export async function draftReportInEditorAction(
  prompt: string,
  definition: ReportDefinition | null,
  conversationId: string | null,
): Promise<ReportEditorDraft> {
  try {
    return await draftReportForEditor(prompt, definition, conversationId);
  } catch {
    return { kind: "failed" };
  }
}
