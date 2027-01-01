import { Extension, Mark, Node, mergeAttributes, type AnyExtension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { Node as ProseNode } from "@tiptap/pm/model";
import { ReactNodeViewRenderer } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { BlockId, withoutAlign } from "@/components/modules/hub/document";
import { newBlockId } from "@/models/hub";
import { BLANK, FIELD, FILL_IN, PAGE_BREAK, SIGNATURE, TO_WRITE } from "./templateText";
import { BlankView, FieldChipView, FillInView, PageBreakView, SignatureView, ToWriteView } from "./nodeViews";

/*
 * The schema of a template's text: the backend's whitelist, node for node and attribute for attribute. The backend
 * refuses a text it does not know rather than cleaning it.
 */

const data = (name: string, attribute: string) => ({
  default: null,
  parseHTML: (el: HTMLElement) => el.getAttribute(attribute),
  renderHTML: (attrs: Record<string, unknown>) => (attrs[name] == null ? {} : { [attribute]: String(attrs[name]) }),
});

const FieldNode = Node.create({
  name: FIELD,
  group: "inline",
  inline: true,
  atom: true,
  addAttributes() {
    return { key: data("key", "data-field") };
  },
  parseHTML: () => [{ tag: "span[data-field]" }],
  renderHTML: ({ HTMLAttributes }) => ["span", HTMLAttributes],
  addNodeView: () => ReactNodeViewRenderer(FieldChipView, { as: "span", className: "inline" }),
});

const FillInNode = Node.create({
  name: FILL_IN,
  group: "inline",
  inline: true,
  atom: true,
  addAttributes() {
    return {
      id: data("id", "data-fill-in"),
      name: data("name", "data-name"),
      kind: { ...data("kind", "data-kind"), default: "text" },
      signer: data("signer", "data-signer"),
      profileField: data("profileField", "data-profile-field"),
    };
  },
  parseHTML: () => [{ tag: "span[data-fill-in]" }],
  renderHTML: ({ HTMLAttributes }) => ["span", HTMLAttributes],
  addNodeView: () => ReactNodeViewRenderer(FillInView, { as: "span", className: "inline" }),
});

const BlankNode = Node.create({
  name: BLANK,
  group: "inline",
  inline: true,
  atom: true,
  addAttributes() {
    return { id: data("id", "data-blank"), text: data("text", "data-text"), suggestion: data("suggestion", "data-suggestion") };
  },
  parseHTML: () => [{ tag: "span[data-blank]" }],
  renderHTML: ({ HTMLAttributes }) => ["span", HTMLAttributes],
  addNodeView: () => ReactNodeViewRenderer(BlankView, { as: "span", className: "inline" }),
});

const ToWriteNode = Node.create({
  name: TO_WRITE,
  group: "inline",
  inline: true,
  atom: true,
  addAttributes() {
    return { id: data("id", "data-to-write"), hint: data("hint", "data-hint"), example: data("example", "data-example") };
  },
  parseHTML: () => [{ tag: "span[data-to-write]" }],
  renderHTML: ({ HTMLAttributes }) => ["span", HTMLAttributes],
  addNodeView: () => ReactNodeViewRenderer(ToWriteView, { as: "span", className: "inline" }),
});

const OWN_ID = new Set([FILL_IN, BLANK, TO_WRITE]);
const InlineIds = Extension.create({
  name: "templateInlineIds",
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey("templateInlineIds"),
        // A pasted copy is another thing, so it needs an id of its own.
        appendTransaction: (transactions, _old, state) => {
          if (!transactions.some((tr) => tr.docChanged)) return null;
          const seen = new Set<string>();
          const tr = state.tr;
          state.doc.descendants((node, pos) => {
            if (!OWN_ID.has(node.type.name)) return;
            const id = String(node.attrs.id ?? "");
            if (id && !seen.has(id)) return void seen.add(id);
            const fresh = `f${newBlockId()}`;
            seen.add(fresh);
            tr.setNodeMarkup(pos, undefined, { ...node.attrs, id: fresh });
          });
          return tr.docChanged ? tr.setMeta("addToHistory", false) : null;
        },
      }),
    ];
  },
});

const SignatureNode = Node.create({
  name: SIGNATURE,
  group: "block",
  atom: true,
  addAttributes() {
    return { id: data("id", "data-block-id"), signer: data("signer", "data-signer") };
  },
  parseHTML: () => [{ tag: "div[data-signature]" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-signature": "" })],
  addNodeView: () => ReactNodeViewRenderer(SignatureView, { className: "template-signature" }),
});

const PageBreakNode = Node.create({
  name: PAGE_BREAK,
  group: "block",
  atom: true,
  addAttributes() {
    return { id: data("id", "data-block-id") };
  },
  parseHTML: () => [{ tag: "div[data-page-break]" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-page-break": "" })],
  addNodeView: () => ReactNodeViewRenderer(PageBreakView),
});

/** Kept for a text that already has it; there is no button, shortcut or typing rule for it. */
const StrikeMark = Mark.create({
  name: "strike",
  parseHTML: () => [{ tag: "s" }],
  renderHTML: () => ["s", 0],
});

/** The block at `from` starts a page: `height` is the room to leave above it. */
type Push = { from: number; to: number; height: number };
const pushesKey = new PluginKey<DecorationSet>("templatePages");

const PagePushes = Extension.create({
  name: "templatePages",
  addProseMirrorPlugins() {
    return [
      new Plugin<DecorationSet>({
        key: pushesKey,
        state: {
          init: () => DecorationSet.empty,
          apply: (tr, set) => {
            const next = tr.getMeta(pushesKey) as Push[] | undefined;
            if (!next) return set.map(tr.mapping, tr.doc);
            return DecorationSet.create(
              tr.doc,
              next.map(({ from, to, height }) => Decoration.node(from, to, { style: `--push: ${height}px` }, { height })),
            );
          },
        },
        props: { decorations: (state) => pushesKey.getState(state) },
      }),
    ];
  },
});

export { pushesKey, type Push };

/** The blocks that differ from another version, tinted. */
const tintedBlocks = (ids: string[]) =>
  Extension.create({
    name: "templateTint",
    addProseMirrorPlugins: () => [
      new Plugin({
        props: {
          decorations: (state) => {
            const out: Decoration[] = [];
            state.doc.forEach((node, offset) => {
              if (ids.includes(String(node.attrs.id ?? ""))) out.push(Decoration.node(offset, offset + node.nodeSize, { class: "template-changed" }));
            });
            return DecorationSet.create(state.doc, out);
          },
        },
      }),
    ],
  });

const isBlank = (node: ProseNode | null | undefined) => Boolean(node?.isTextblock && node.content.size === 0);

/** A new document says where its title and its text go until something is written. */
const Hints = (words: { title: string; body: string }) =>
  Extension.create({
    name: "templateHints",
    addProseMirrorPlugins: () => [
      new Plugin({
        props: {
          decorations: (state) => {
            const { doc } = state;
            const out: Decoration[] = [];
            const hint = (pos: number, node: ProseNode, text: string) =>
              out.push(Decoration.node(pos, pos + node.nodeSize, { class: "is-empty", "data-placeholder": text }));
            const first = doc.firstChild;
            if (!first) return null;
            if (first.type.name === "heading" && isBlank(first)) hint(0, first, words.title);
            const second = doc.childCount === 2 ? doc.child(1) : null;
            if (second && isBlank(second)) hint(first.nodeSize, second, words.body);
            if (doc.childCount === 1 && first.type.name === "paragraph" && isBlank(first)) hint(0, first, words.body);
            return DecorationSet.create(doc, out);
          },
        },
      }),
    ],
  });

export const templateExtensions = (words: { title: string; body: string }, changed: string[] = []): AnyExtension[] => [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    code: false,
    codeBlock: false,
    link: false,
    strike: false,
    // It would write a paragraph under a signature at the end, and opening a template would change it.
    trailingNode: false,
    dropcursor: { color: "var(--accent)", width: 2 },
  }),
  StrikeMark,
  Highlight,
  Table.configure({ resizable: false }),
  TableRow,
  withoutAlign(TableHeader),
  withoutAlign(TableCell),
  BlockId,
  FieldNode,
  FillInNode,
  BlankNode,
  ToWriteNode,
  InlineIds,
  SignatureNode,
  PageBreakNode,
  PagePushes,
  Hints(words),
  ...(changed.length > 0 ? [tintedBlocks(changed)] : []),
];
