"use client";

import * as React from "react";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import type { ActionError } from "@/lib/errors/ActionError";
import { saveRefusal } from "@/lib/errors/savedElsewhere";
import { usePlaceDraft } from "@/components/hooks/usePlaceDraft";

type Sent<T, V> = {
  /** What is typed, the name trimmed. */
  values: T;
  /** What the change started from. */
  from: T;
  version: V | undefined;
};

/** The one form of a unit's page, saved whole: its draft, its Save row and the question on the way out. */
export function useUnitForm<T extends { name: string }, Saved, V = number>({ stored, version, nameRequired, isComplete, send, onSaved }: {
  stored: T;
  version: V | undefined;
  nameRequired: string;
  /** What else has to be filled in besides the name. */
  isComplete?: (values: T) => boolean;
  /** Sends the save. A refusal is a rejection. */
  send: (sent: Sent<T, V>) => Promise<Saved>;
  onSaved?: (saved: Saved) => void;
}) {
  const draft = usePlaceDraft(stored, version);
  const guard = useUnsavedChangesGuard(draft.dirty);
  const [tried, setTried] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [refusal, setRefusal] = React.useState<unknown>(null);
  const { values, from, dirty } = draft;
  const name = values.name.trim();

  const save = async (): Promise<boolean> => {
    setTried(true);
    if (!name || isComplete?.(values) === false) return false;
    if (!dirty) return true;
    setSaving(true);
    setRefusal(null);
    try {
      const saved = await send({ values: { ...values, name }, from, version: draft.version });
      draft.clear();
      setTried(false);
      onSaved?.(saved);
      return true;
    } catch (error) {
      setRefusal(error);
      draft.refused(error);
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    values,
    change: draft.change,
    savedElsewhere: draft.savedElsewhere,
    saving,
    tried,
    nameError: tried && !name ? nameRequired : null,
    /** What the server refused, by field. */
    errors: (refusal as ActionError | null)?.fieldErrors ?? {},
    saveRow: { dirty, saving, error: dirty ? saveRefusal(refusal) : null, onSave: () => void save() },
    leaving: {
      isOpen: guard.pendingHref !== null,
      onCancelAction: guard.stay,
      onConfirmAction: guard.leave,
      onSaveAction: save,
      changes: draft.changes,
    },
  };
}
