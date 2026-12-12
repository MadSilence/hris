"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { draftForEditor, type EditorDraft } from "@/api/modules/assistant";
import type { AutomationDefinition } from "@/models/automations";

/** Drafts in the editor through the assistant; the editor keeps the draft unsaved until its author saves it. */
export async function draftInEditorAction(
  prompt: string,
  definition: AutomationDefinition,
  conversationId: string | null = null,
): Promise<EditorDraft> {
  try {
    return await draftForEditor(prompt, definition, conversationId);
  } catch {
    return { kind: "failed" };
  }
}
