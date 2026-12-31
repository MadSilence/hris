"use client";

import * as React from "react";
import { useEditor, type Editor } from "@tiptap/react";
import type { AnyExtension } from "@tiptap/core";
import { useTranslations } from "next-intl";
import { serializeDoc, withBlockIds, type DocNode } from "@/components/modules/hub/document";
import { templateExtensions } from "./extensions";
import { startingDoc } from "./templateText";

/**
 * The editor over a template's text. The text is read once per `openKey`; from then on the editor owns it and hands
 * every change back as the stored string.
 */
export const useTemplateText = ({
  body,
  openKey,
  editable,
  changed,
  extra,
  label,
  onOpened,
  onText,
}: {
  body: string | null;
  openKey: string;
  editable: boolean;
  /** Blocks to tint. */
  changed?: string[];
  extra?: AnyExtension[];
  /** How a screen reader calls it, when it is not the document. */
  label?: string;
  onOpened?: (body: string) => void;
  onText?: (body: string) => void;
}): Editor | null => {
  const t = useTranslations("documentTemplates.text");
  const heard = React.useRef({ onOpened, onText });
  heard.current = { onOpened, onText };
  return useEditor(
    {
      extensions: [...templateExtensions({ title: t("titlePlaceholder"), body: t("bodyPlaceholder") }, changed), ...(extra ?? [])],
      content: withBlockIds(startingDoc(body)) as Record<string, unknown>,
      editable,
      immediatelyRender: false,
      editorProps: {
        attributes: { class: "template-prose outline-none", "aria-label": label ?? t("label"), role: "textbox", "aria-multiline": "true" },
      },
      onCreate: ({ editor }) => heard.current.onOpened?.(serializeDoc(editor.getJSON() as DocNode)),
      onUpdate: ({ editor }) => heard.current.onText?.(serializeDoc(editor.getJSON() as DocNode)),
    },
    [openKey],
  );
};
