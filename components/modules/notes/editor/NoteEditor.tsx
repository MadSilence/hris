"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Banner } from "@/components/desact/alert";
import { useSavedElsewhere } from "@/components/hooks/useSavedElsewhere";
import { showError } from "@/lib/errors/errorToast";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { Note } from "@/models/notes";
import { updateNoteAction } from "../actions/notesActions";
import { NoteComposer, type ComposerSubmit, type NoteDraft } from "./NoteComposer";

/**
 * A note edited in place. The save stands on the version the note had when it was opened; somebody else's save in
 * between refuses it, the text stays, and the next Save goes over theirs.
 */
export const NoteEditor: React.FC<{
  userId: string;
  personName: string;
  note: Note;
  /** Reads the notes again. */
  reread: () => Promise<unknown>;
  onSaved: () => void;
  onCancel: () => void;
  onDraft: (draft: NoteDraft | null) => void;
}> = ({ userId, personName, note, reread, onSaved, onCancel, onDraft }) => {
  const t = useTranslations("notes");
  const [version, setVersion] = React.useState(note.version);
  const elsewhere = useSavedElsewhere(version, note.version, () => setVersion(note.version));

  const save = async (value: ComposerSubmit): Promise<boolean> => {
    try {
      unwrapAction(await updateNoteAction({ userId, noteId: note.id, write: { ...value, version } }));
    } catch (error) {
      if (!isSavedElsewhere(error)) {
        showError(error);
        return false;
      }
      elsewhere.refused(error);
      await reread();
      return false;
    }
    onSaved();
    await reread();
    return true;
  };

  return (
    <div className="flex flex-col gap-3">
      {elsewhere.shown && <Banner>{t("composer.savedElsewhere")}</Banner>}
      <NoteComposer
        userId={userId}
        personName={personName}
        editing={note}
        autoFocus
        onSubmit={save}
        onCancel={onCancel}
        onDraft={onDraft}
      />
    </div>
  );
};
