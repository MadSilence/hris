import { Extension, Node, mergeAttributes, type AnyExtension, type Editor, type Range } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { Placeholder } from "@tiptap/extensions";
import Suggestion, { type SuggestionKeyDownProps, type SuggestionProps } from "@tiptap/suggestion";
import { isSafeNoteHref } from "./noteDoc";

/*
 * The note composer's schema (CH5: TipTap, every package MIT). It is the backend's whitelist (`NoteBody`), node for node:
 * paragraphs, bulleted and numbered lists, bold, italic, links (https and mailto) and mentions. A TipTap default the
 * backend does not know is left out here, because the backend refuses a body rather than cleaning it.
 */

/** A mention (N05): a person's id and their name as it was when picked. Inline and atomic — one chip, deleted whole. */
export const MentionNode = Node.create({
  name: "mention",
  group: "inline",
  inline: true,
  atom: true,
  selectable: false,
  addAttributes() {
    return {
      id: { default: null, parseHTML: (el: HTMLElement) => el.getAttribute("data-id") },
      label: { default: null, parseHTML: (el: HTMLElement) => el.getAttribute("data-label") },
    };
  },
  parseHTML() {
    return [{ tag: "span[data-mention]" }];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-mention": "",
        "data-id": node.attrs.id,
        "data-label": node.attrs.label,
        class: "note-mention",
      }),
      `@${String(node.attrs.label ?? "")}`,
    ];
  },
  renderText({ node }) {
    return `@${String(node.attrs.label ?? "")}`;
  },
});

/** The link mark without `title`, which the backend does not accept; only https and mailto. Pasted links become links. */
const NoteLink = Link.extend({
  addAttributes() {
    const parent = (this.parent?.() ?? {}) as Record<string, unknown>;
    const { title: _title, ...rest } = parent;
    return rest;
  },
}).configure({
  openOnClick: false,
  autolink: true,
  linkOnPaste: true,
  defaultProtocol: "https",
  protocols: ["https", "mailto"],
  isAllowedUri: (url) => isSafeNoteHref(url),
});

/** A candidate as the "@" list draws it. */
export type MentionItem = { id: string; label: string };

/** What the React side gives the "@" plugin: where to draw the list and how to move in it. */
export type MentionBridge = {
  show: (state: { query: string; rect: DOMRect | null; command: (item: MentionItem) => void } | null) => void;
  keyDown: (event: KeyboardEvent) => boolean;
};

/**
 * "@" opens the people list at the caret (a small extension of our own over `@tiptap/suggestion`, as the hub's "/" is).
 * The plugin finds the trigger and the query; the list — who may be mentioned is the server's answer — is React's.
 */
const mentionSuggestion = (bridge: { current: MentionBridge | null }) =>
  Extension.create({
    name: "noteMentionSuggestion",
    // Before the submit shortcut: while the list is open, Enter picks a person rather than adding the note.
    priority: 1000,
    addProseMirrorPlugins() {
      return [
        Suggestion<MentionItem, MentionItem>({
          editor: this.editor,
          pluginKey: new PluginKey("noteMention"),
          char: "@",
          allowSpaces: true,
          items: () => [],
          command: ({ editor, range, props }) => insertMention(editor, range, props),
          render: () => {
            const draw = (props: SuggestionProps<MentionItem, MentionItem>) =>
              bridge.current?.show({ query: props.query, rect: props.clientRect?.() ?? null, command: props.command });
            return {
              onStart: draw,
              onUpdate: draw,
              onExit: () => bridge.current?.show(null),
              onKeyDown: (props: SuggestionKeyDownProps) => {
                if (props.event.key === "Escape") {
                  bridge.current?.show(null);
                  return true;
                }
                return bridge.current?.keyDown(props.event) ?? false;
              },
            };
          },
        }),
      ];
    },
  });

export const insertMention = (editor: Editor, range: Range, item: MentionItem) =>
  editor
    .chain()
    .focus()
    .insertContentAt(range, [
      { type: "mention", attrs: { id: item.id, label: item.label } },
      { type: "text", text: " " },
    ])
    .run();

/**
 * Enter adds the note, Shift+Enter starts a new line — a new paragraph, or the next item inside a list (spec "States",
 * N02). Escape is the edit's Cancel (N09).
 */
const submitKeys = (handlers: { current: { submit: () => void; cancel?: () => void } | null }) =>
  Extension.create({
    name: "noteSubmitKeys",
    addKeyboardShortcuts() {
      return {
        Enter: () => {
          handlers.current?.submit();
          return true;
        },
        "Shift-Enter": ({ editor }) => editor.commands.splitListItem("listItem") || editor.commands.splitBlock(),
        Escape: () => {
          if (!handlers.current?.cancel) return false;
          handlers.current.cancel();
          return true;
        },
      };
    },
  });

export const noteExtensions = (options: {
  placeholder: string;
  mentions: { current: MentionBridge | null };
  keys: { current: { submit: () => void; cancel?: () => void } | null };
}): AnyExtension[] => [
  StarterKit.configure({
    heading: false,
    code: false,
    codeBlock: false,
    blockquote: false,
    horizontalRule: false,
    strike: false,
    underline: false,
    link: false,
    trailingNode: false,
  }),
  NoteLink,
  MentionNode,
  mentionSuggestion(options.mentions),
  submitKeys(options.keys),
  Placeholder.configure({ placeholder: options.placeholder }),
];
