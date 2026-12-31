import type { Editor } from "@tiptap/core";
import type { Node as ProseNode } from "@tiptap/pm/model";
import { NodeSelection, TextSelection } from "@tiptap/pm/state";
import { newBlockId } from "@/components/modules/hub/document";
import type { TemplateProblem } from "@/models/documentTemplates";
import { FIELD, FILL_IN, PAGE_BREAK, SIGNATURE, TO_WRITE } from "./templateText";

/** The place a problem is about; the second one when the trouble is that there are two. */
export const placeOf = (doc: ProseNode, problem: Pick<TemplateProblem, "kind" | "key">): number | null => {
  const found: number[] = [];
  doc.descendants((node, pos) => {
    const type = node.type.name;
    const key =
      problem.kind === "FIELD_GONE" ? type === FIELD && node.attrs.key
      : problem.kind === "WORD_TO_WRITE" ? type === TO_WRITE && node.attrs.id
      : problem.kind.startsWith("FILL_IN") ? type === FILL_IN && node.attrs.id
      : type === SIGNATURE && node.attrs.signer;
    if (key && key === problem.key) found.push(pos);
  });
  return found[problem.kind === "SIGNER_SIGNS_TWICE" ? 1 : 0] ?? null;
};

/** The first of them in reading order. */
export const firstPlace = (doc: ProseNode, problems: TemplateProblem[]): number | null =>
  problems.reduce<number | null>((first, problem) => {
    const at = placeOf(doc, problem);
    return at === null || (first !== null && first <= at) ? first : at;
  }, null);

/** Puts something inline at the cursor, or at the end of the text when nobody has put a cursor in it. */
export const insertInline = (editor: Editor, node: { type: string; attrs: Record<string, unknown> }, atCursor: boolean) => {
  const { doc } = editor.state;
  const last = doc.lastChild;
  if (atCursor) return editor.chain().focus().insertContent(node).run();
  if (last?.isTextblock) return editor.chain().focus("end").insertContent(node).run();
  return editor.chain().insertContentAt(doc.content.size, { type: "paragraph", content: [node] }).focus("end").run();
};

/** After the paragraph with the cursor, in its place when it is empty; at the end without a cursor. */
const insertBlock = (editor: Editor, node: { type: string; attrs: Record<string, unknown> }, atCursor: boolean): number => {
  const { doc, selection } = editor.state;
  const { $from } = selection;
  const inText = atCursor && $from.depth > 0;
  const block = inText ? $from.node(1) : null;
  const from = inText ? $from.before(1) : doc.content.size;
  const replaces = Boolean(block?.isTextblock && block.content.size === 0);
  const at = inText && !replaces ? $from.after(1) : from;
  editor.chain().insertContentAt(replaces ? { from, to: from + (block?.nodeSize ?? 0) } : at, node).run();
  return at;
};

/** Returns where the new place stands. */
export const insertSignature = (editor: Editor, signer: string, atCursor: boolean): number =>
  insertBlock(editor, { type: SIGNATURE, attrs: { id: newBlockId(), signer } }, atCursor);

export const insertPageBreak = (editor: Editor) => {
  const at = insertBlock(editor, { type: PAGE_BREAK, attrs: { id: newBlockId() } }, true);
  const after = at + 1;
  // Something must follow it to be written on the new page.
  if (after >= editor.state.doc.content.size) editor.commands.insertContentAt(after, { type: "paragraph" });
  editor.chain().focus(after + 1).run();
};

/** Moves a top-level block one place up or down; where it then stands, or null at an end. */
export const moveBlock = (editor: Editor, offset: number, by: 1 | -1): number | null => {
  const { state, view } = editor;
  const at = state.doc.resolve(offset);
  const node = at.nodeAfter;
  const other = by < 0 ? at.nodeBefore : node && state.doc.resolve(offset + node.nodeSize).nodeAfter;
  if (!node || !other) return null;
  const target = by < 0 ? offset - other.nodeSize : offset + other.nodeSize;
  const tr = state.tr.delete(offset, offset + node.nodeSize).insert(target, node);
  tr.setSelection(node.isTextblock ? TextSelection.near(tr.doc.resolve(target + 1)) : NodeSelection.create(tr.doc, target));
  view.dispatch(tr.scrollIntoView());
  return target;
};

export const setAttrs = (editor: Editor, at: number, attrs: Record<string, unknown>) =>
  editor.commands.command(({ tr }) => {
    const node = tr.doc.nodeAt(at);
    if (!node) return false;
    tr.setNodeMarkup(at, undefined, { ...node.attrs, ...attrs });
    return true;
  });

/** Plain words in the place of what stood there, as bold or not as it was. */
export const writeAt = (editor: Editor, at: number, text: string) =>
  editor.commands.command(({ tr, state }) => {
    const node = tr.doc.nodeAt(at);
    if (!node || !text) return false;
    tr.replaceWith(at, at + node.nodeSize, state.schema.text(text, node.marks));
    return true;
  });

export const removeAt = (editor: Editor, at: number) =>
  editor.commands.command(({ tr }) => {
    const node = tr.doc.nodeAt(at);
    if (!node) return false;
    tr.delete(at, at + node.nodeSize);
    return true;
  });
