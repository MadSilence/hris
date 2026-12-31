"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { EditorContent, type Editor } from "@tiptap/react";
import { toast } from "sonner";
import { Button } from "@/components/desact/button";
import { useTemplateEdits } from "@/components/modules/assistant";
import { newBlockId, serializeDoc } from "@/components/modules/hub/document";
import { keepChange, showChanges, standing, type WaitingChange } from "./changes";
import { TextFactsContext, useTextFacts } from "./TextContext";
import { useTemplateText } from "./useTemplateText";

/** The changes noddo AI drafted to this text and nobody has answered yet. */
export const useWaitingChanges = (templateId: string, editor: Editor | null) => {
  const t = useTranslations("documentTemplates.change");
  const [changes, setChanges] = React.useState<WaitingChange[]>([]);

  useTemplateEdits(templateId, (edit) => {
    if (!editor || editor.isDestroyed || !editor.isEditable) return;
    const offered = edit.changes.map((change): WaitingChange => {
      const box = document.createElement("div");
      box.contentEditable = "false";
      return { ...change, key: newBlockId(), box };
    });
    const fit = standing(editor.state.doc, offered);
    if (fit.length < offered.length) toast(t("moved"));
    const anew = new Set(fit.map((c) => c.blockId));
    // Asked again about the same words: the newer answer takes the place of the older one.
    setChanges((held) => [...held.filter((c) => !anew.has(c.blockId)), ...fit]);
    if (fit[0]) requestAnimationFrame(() => fit[0].box.scrollIntoView({ block: "center" }));
  });

  React.useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    showChanges(editor, changes);
    if (changes.length === 0) return;
    const onUpdate = () => {
      const left = standing(editor.state.doc, changes);
      if (left.length < changes.length) setChanges(left);
    };
    editor.on("update", onUpdate);
    return () => void editor.off("update", onUpdate);
  }, [editor, changes]);

  return {
    changes,
    answer: (change: WaitingChange, keep: boolean) => {
      setChanges((held) => held.filter((c) => c.key !== change.key));
      if (keep && editor) keepChange(editor, change);
    },
  };
};

const NewWords: React.FC<{ change: WaitingChange }> = ({ change }) => {
  const t = useTranslations("documentTemplates.change");
  const facts = useTextFacts();
  const editor = useTemplateText({ body: serializeDoc({ type: "doc", content: change.nodes }), openKey: change.key, editable: false, label: t("label") });
  return (
    <TextFactsContext.Provider value={{ ...facts, onOpen: undefined, openAt: null }}>
      <EditorContent editor={editor} />
    </TextFactsContext.Provider>
  );
};

/** Under the words each would change: the new ones, Undo and Keep. */
export const ChangeBoxes: React.FC<{ changes: WaitingChange[]; onAnswer: (change: WaitingChange, keep: boolean) => void }> = ({ changes, onAnswer }) => {
  const t = useTranslations("documentTemplates.change");
  return changes.map((change) =>
    createPortal(
      <div role="group" aria-label={t("label")} className="rounded-tint bg-accent-subtle px-3 pt-2.5 pb-3">
        {change.nodes.length > 0 ? <NewWords change={change} /> : <p className="text-body text-secondary">{t("removed")}</p>}
        <div className="mt-3 flex justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => onAnswer(change, false)}>
            {t("undo")}
          </Button>
          <Button type="button" size="sm" onClick={() => onAnswer(change, true)}>
            {t("keep")}
          </Button>
        </div>
      </div>,
      change.box,
      change.key,
    ),
  );
};
