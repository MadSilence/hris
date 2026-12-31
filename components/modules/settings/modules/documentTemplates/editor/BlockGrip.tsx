"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { Editor } from "@tiptap/react";
import { NodeSelection } from "@tiptap/pm/state";
import type { Slice } from "@tiptap/pm/model";
import { DragDropVerticalIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { moveBlock } from "./textCommands";

/** What ProseMirror reads while a block is dragged (`EditorView.dragging`). */
type Dragging = { slice: Slice; move: boolean };

/** The dragged block as it follows the pointer: a tilted copy, which the browser photographs and drops. */
const liftedCopy = (dom: HTMLElement): HTMLElement => {
  const box = document.createElement("div");
  box.className = "template-prose template-lifted";
  box.style.width = `${dom.offsetWidth}px`;
  const copy = dom.cloneNode(true) as HTMLElement;
  copy.style.removeProperty("--push");
  box.append(copy);
  document.body.append(box);
  window.setTimeout(() => box.remove(), 0);
  return box;
};

/**
 * The grip left of a block: dragged, it moves the block; in focus, the arrows do. It stands at the block under the
 * pointer, or at the one with the cursor.
 */
export const BlockGrip: React.FC<{ editor: Editor; surface: React.RefObject<HTMLDivElement | null> }> = ({ editor, surface }) => {
  const t = useTranslations("documentTemplates.text");
  const [at, setAt] = React.useState<{ offset: number; top: number; left: number } | null>(null);
  const button = React.useRef<HTMLButtonElement>(null);

  const place = React.useCallback(
    (offset: number) => {
      if (editor.isDestroyed) return;
      const dom = editor.view.nodeDOM(offset);
      if (!(dom instanceof HTMLElement)) return;
      const line = Math.min(dom.offsetHeight, 32);
      setAt({ offset, top: editor.view.dom.offsetTop + dom.offsetTop + line / 2 - 12, left: Math.max(0, editor.view.dom.offsetLeft + dom.offsetLeft - 32) });
    },
    [editor],
  );

  React.useEffect(() => {
    const root = surface.current;
    if (!root) return;
    const onMove = (event: MouseEvent) => {
      if (editor.isDestroyed || (button.current && document.activeElement === button.current)) return;
      const { doc } = editor.state;
      let found: number | null = null;
      doc.forEach((_node, offset) => {
        const dom = editor.view.nodeDOM(offset);
        if (found !== null || !(dom instanceof HTMLElement)) return;
        const rect = dom.getBoundingClientRect();
        // Two signatures stand on one line: the nearer one is meant.
        if (event.clientY >= rect.top - 3 && event.clientY <= rect.bottom + 3 && event.clientX <= rect.right) found = offset;
      });
      if (found === null) setAt(null);
      else place(found);
    };
    const onLeave = () => {
      if (document.activeElement !== button.current) setAt(null);
    };
    const onCursor = () => {
      const { $from } = editor.state.selection;
      if (editor.isFocused) place($from.depth > 0 ? $from.before(1) : $from.pos);
    };
    root.addEventListener("mousemove", onMove);
    root.addEventListener("mouseleave", onLeave);
    editor.on("selectionUpdate", onCursor);
    return () => {
      root.removeEventListener("mousemove", onMove);
      root.removeEventListener("mouseleave", onLeave);
      editor.off("selectionUpdate", onCursor);
    };
  }, [editor, surface, place]);

  if (!at || !editor.isEditable || !editor.state.doc.nodeAt(at.offset)) return null;

  const onDragStart = (event: React.DragEvent<HTMLButtonElement>) => {
    const { view } = editor;
    const selection = NodeSelection.create(view.state.doc, at.offset);
    view.dispatch(view.state.tr.setSelection(selection));
    const dom = view.nodeDOM(at.offset);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", "");
    if (dom instanceof HTMLElement) event.dataTransfer.setDragImage(liftedCopy(dom), 0, 12);
    (view as unknown as { dragging: Dragging | null }).dragging = { slice: selection.content(), move: true };
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const by = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : null;
    if (by === null) return;
    event.preventDefault();
    const moved = moveBlock(editor, at.offset, by);
    if (moved !== null) requestAnimationFrame(() => place(moved));
  };

  return (
    <button
      ref={button}
      type="button"
      draggable
      onDragStart={onDragStart}
      onKeyDown={onKeyDown}
      aria-label={t("move")}
      className="absolute flex h-6 w-6 cursor-grab items-center justify-center rounded-tag text-tertiary outline-none hover:bg-mist hover:text-secondary focus-visible:shadow-focus"
      style={{ top: at.top, left: at.left }}
    >
      <Icon icon={DragDropVerticalIcon} className="size-[18px]" />
    </button>
  );
};
