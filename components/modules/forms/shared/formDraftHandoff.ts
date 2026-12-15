import type { FormWrite } from "@/models/forms";
import { newQuestionId } from "@/models/forms/questions";

const KEY = "noddo.forms.draft.";
// What this page already took, so a second read in the same page load gets the same draft.
const taken = new Map<string, FormWrite | null>();

/**
 * Leaves a drafted form for the editor this tab opens next, and answers the id the editor's address carries. Session
 * storage, not the server: the form exists only once the person saves it there.
 */
export const saveFormDraft = (write: FormWrite): string => {
  const id = newQuestionId();
  try {
    sessionStorage.setItem(KEY + id, JSON.stringify(write));
  } catch {
    // A full or blocked storage leaves the editor empty, which is still a form to make.
  }
  return id;
};

/** The draft left under this id. Storage gives it once; a repeated read in the same page load is answered from memory. */
export const takeFormDraft = (id: string): FormWrite | null => {
  if (taken.has(id)) return taken.get(id) ?? null;
  const value = readDraft(id);
  taken.set(id, value);
  return value;
};

const readDraft = (id: string): FormWrite | null => {
  try {
    const raw = sessionStorage.getItem(KEY + id);
    if (raw === null) return null;
    sessionStorage.removeItem(KEY + id);
    const value = JSON.parse(raw) as FormWrite | null;
    return value && typeof value === "object" && Array.isArray(value.questions) ? value : null;
  } catch {
    return null;
  }
};
