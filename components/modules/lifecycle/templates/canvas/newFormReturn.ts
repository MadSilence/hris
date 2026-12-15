import { createContext } from "react";
import { NEW_FORM, NEW_FORM_FOR } from "@/components/modules/forms/shared";
import type { TemplateDraft } from "./draft";

/**
 * A questionnaire task's New form leaves the template for the forms editor. A task without a form cannot be saved yet,
 * so the draft waits in the tab's session storage and comes back with the new form picked.
 */
type Kept = { draft: TemplateDraft; itemKey: string };

const storageKey = (templateId: string) => `hris.templateNewForm.${templateId}`;

/** Keeps the draft and answers where New form goes, its Back naming the task that asked. */
export const keepDraftForNewForm = (templateId: string, draft: TemplateDraft, itemKey: string, path: string): string => {
  window.sessionStorage.setItem(storageKey(templateId), JSON.stringify({ draft, itemKey } satisfies Kept));
  const back = `${path}?${NEW_FORM_FOR}=${encodeURIComponent(itemKey)}`;
  return `/forms/new?back=${encodeURIComponent(back)}`;
};

/** The kept draft once, when this address is the editor's way back to it; the new form, if one was made. */
export const takeDraftBack = (templateId: string, search: string): (Kept & { formId: string | null }) | null => {
  const params = new URLSearchParams(search);
  const itemKey = params.get(NEW_FORM_FOR);
  if (!itemKey) return null;
  const raw = window.sessionStorage.getItem(storageKey(templateId));
  window.sessionStorage.removeItem(storageKey(templateId));
  if (!raw) return null;
  try {
    const kept = JSON.parse(raw) as Kept;
    if (kept.itemKey !== itemKey || !Array.isArray(kept.draft?.items)) return null;
    return { ...kept, formId: params.get(NEW_FORM) };
  } catch {
    return null;
  }
};

/** Opens the forms editor for a new form from the template being edited; absent elsewhere, where New form is a link. */
export const NewFormContext = createContext<(() => void) | null>(null);
