import { Extension, type Editor } from "@tiptap/core";
import { Fragment, type Node as ProseNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { TemplateEditEvent } from "@/api/modules/operations/propose/draftDocumentTemplate";

/*
 * Changes by noddo AI that wait for an answer. They stand beside the document, not in it: nothing of them is saved,
 * printed or undone until the person keeps them.
 */
export type WaitingChange = TemplateEditEvent["changes"][number] & { key: string; box: HTMLElement };

const changesKey = new PluginKey<WaitingChange[]>("templateChanges");

const placeOfChange = (doc: ProseNode, change: Pick<WaitingChange, "blockId" | "was">): { at: number; node: ProseNode } | null => {
  let found: { at: number; node: ProseNode } | null = null;
  doc.forEach((node, at) => {
    // Another text by now: the change was drafted to words that are gone.
    if (node.attrs.id === change.blockId && node.textContent.trim() === change.was) found = { at, node };
  });
  return found;
};

export const TemplateChanges = Extension.create({
  name: "templateChanges",
  addProseMirrorPlugins: () => [
    new Plugin<WaitingChange[]>({
      key: changesKey,
      state: { init: () => [], apply: (tr, held) => (tr.getMeta(changesKey) as WaitingChange[] | undefined) ?? held },
      props: {
        decorations: (state) =>
          DecorationSet.create(
            state.doc,
            (changesKey.getState(state) ?? []).flatMap((change) => {
              const place = placeOfChange(state.doc, change);
              if (!place) return [];
              const end = place.at + place.node.nodeSize;
              return [
                ...(change.mode === "replace" ? [Decoration.node(place.at, end, { class: "template-struck" })] : []),
                Decoration.widget(end, change.box, { key: change.key, side: -1, stopEvent: () => true, ignoreSelection: true }),
              ];
            }),
          ),
      },
    }),
  ],
});

export const showChanges = (editor: Editor, changes: WaitingChange[]) =>
  editor.view.dispatch(editor.state.tr.setMeta(changesKey, changes).setMeta("addToHistory", false));

/** Those whose words still stand in the text. */
export const standing = (doc: ProseNode, changes: WaitingChange[]) => changes.filter((change) => placeOfChange(doc, change) !== null);

export const keepChange = (editor: Editor, change: WaitingChange): boolean =>
  editor.commands.command(({ tr, state }) => {
    const place = placeOfChange(tr.doc, change);
    if (!place) return false;
    const end = place.at + place.node.nodeSize;
    const nodes = Fragment.from(change.nodes.map((node) => state.schema.nodeFromJSON(node)));
    if (change.mode === "after") tr.insert(end, nodes);
    else if (nodes.size > 0) tr.replaceWith(place.at, end, nodes);
    else tr.delete(place.at, end);
    return true;
  });
