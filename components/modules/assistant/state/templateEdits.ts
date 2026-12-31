"use client";

import * as React from "react";
import type { TemplateEditEvent } from "@/api/modules/operations/propose/draftDocumentTemplate";

/*
 * Changes noddo AI drafted to a template that is open in its editor, on their way from the chat to it. An editor that
 * is gone by then gets nothing: the text it had is what stays.
 */
const listeners = new Set<(edit: TemplateEditEvent) => void>();

export const offerTemplateEdit = (edit: TemplateEditEvent) => listeners.forEach((listener) => listener(edit));

/** Hears the changes drafted to this template while its editor is open. */
export const useTemplateEdits = (templateId: string, onEdit: (edit: TemplateEditEvent) => void) => {
  const heard = React.useRef(onEdit);
  heard.current = onEdit;
  React.useEffect(() => {
    const listener = (edit: TemplateEditEvent) => {
      if (edit.templateId === templateId) heard.current(edit);
    };
    listeners.add(listener);
    return () => void listeners.delete(listener);
  }, [templateId]);
};
