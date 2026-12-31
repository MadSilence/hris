import type { Editor } from "@tiptap/core";
import { newBlockId, parseDoc, type DocNode } from "@/components/modules/hub/document";
import { BLANK, FIELD, FILL_IN } from "./templateText";

export type BlankPlace = {
  id: string;
  text: string;
  suggestion: string | null;
  /** The few words that tell which blank it is. */
  before: string;
  after: string;
  /** More of them, for whoever guesses the field. */
  words: string;
};

const TEXTBLOCKS = new Set(["paragraph", "heading"]);
const wordsOf = (text: string) => text.trim().split(/\s+/).filter(Boolean);

/** The blanks in reading order. One alone in its line, or its table cell, is told by the words before that. */
export const blanksOf = (body: string | null): BlankPlace[] => {
  const out: BlankPlace[] = [];
  let earlier = "";
  const visit = (node: DocNode) => {
    if (!TEXTBLOCKS.has(node.type)) return node.content?.forEach(visit);
    const parts = node.content ?? [];
    const text = (nodes: DocNode[]) => nodes.map((n) => (n.type === "text" ? (n.text ?? "") : n.type === BLANK ? String(n.attrs?.text ?? "") : " ")).join("");
    parts.forEach((part, i) => {
      if (part.type !== BLANK) return;
      const own = text(parts.slice(0, i));
      const right = text(parts.slice(i + 1));
      const left = own.trim() || right.trim() ? own : earlier;
      const before = wordsOf(left.split(/[.;,!?]\s/).at(-1) ?? "").slice(-3);
      const blank = String(part.attrs?.text ?? "");
      out.push({
        id: String(part.attrs?.id ?? ""),
        text: blank,
        suggestion: typeof part.attrs?.suggestion === "string" ? part.attrs.suggestion : null,
        before: before.join(" "),
        after: before.length > 1 ? "" : wordsOf(right).slice(0, 2).join(" "),
        words: [...wordsOf(left).slice(-10), blank, ...wordsOf(right).slice(0, 8)].join(" "),
      });
    });
    const whole = text(parts);
    if (/\p{L}/u.test(whole)) earlier = whole;
  };
  visit(parseDoc(body));
  return out;
};

/** What a blank becomes: a field, a thing the signer types, or the words it was. */
export type BlankChoice = { field: string } | "fillIn" | null;

/** Puts what was chosen into the text as one step, so Undo brings the blanks back. */
export const fillBlanks = (editor: Editor, choices: ReadonlyMap<string, BlankChoice>, signer: string | null) =>
  editor.commands.command(({ tr, state }) => {
    const places: { at: number; size: number; id: string; text: string }[] = [];
    tr.doc.descendants((node, at) => {
      if (node.type.name === BLANK && choices.has(String(node.attrs.id))) places.push({ at, size: node.nodeSize, id: String(node.attrs.id), text: String(node.attrs.text ?? "") });
    });
    for (const { at, size, id, text } of places.reverse()) {
      const choice = choices.get(id) ?? null;
      const marks = tr.doc.nodeAt(at)?.marks ?? [];
      const { nodes } = state.schema;
      const next =
        choice === null ? state.schema.text(text || " ", marks)
        : choice === "fillIn" ? nodes[FILL_IN].create({ id: `f${newBlockId()}`, name: null, kind: "text", signer })
        : nodes[FIELD].create({ key: choice.field });
      tr.replaceWith(at, at + size, next);
    }
    return places.length > 0;
  });

/** noddo AI's guesses, kept in the text without a step of Undo. */
export const suggestFields = (editor: Editor, fields: Record<string, string>) =>
  editor.commands.command(({ tr }) => {
    tr.doc.descendants((node, at) => {
      const key = node.type.name === BLANK && node.attrs.suggestion == null ? fields[String(node.attrs.id)] : undefined;
      if (key) tr.setNodeMarkup(at, undefined, { ...node.attrs, suggestion: key });
    });
    if (tr.docChanged) tr.setMeta("addToHistory", false);
    return tr.docChanged;
  });

export const blankAt = (editor: Editor, id: string): number | null => {
  let found: number | null = null;
  editor.state.doc.descendants((node, at) => {
    if (node.type.name === BLANK && node.attrs.id === id) found = at;
  });
  return found;
};
