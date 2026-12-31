import { Extension, type Editor, type Range } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import Suggestion, { type SuggestionKeyDownProps, type SuggestionProps } from "@tiptap/suggestion";

export type SlashChoice = { type: "field"; key: string } | { type: "signature" } | { type: "fillIn" };

export type SlashFieldsBridge = {
  find: (query: string) => SlashChoice[];
  show: (state: { items: SlashChoice[]; rect: DOMRect | null; command: (item: SlashChoice) => void } | null) => void;
  keyDown: (event: KeyboardEvent) => boolean;
  run: (item: SlashChoice, editor: Editor, range: Range) => void;
};

/** How many fields the list offers: a few before anything is typed, then what matches. */
const FIRST = ["startDate", "probationEnd", "fullName", "jobTitle"];
const MOST = 8;

export const slashChoices = (
  query: string,
  fields: { key: string; label: string }[],
  words: { signature: string; fillIn: string },
): SlashChoice[] => {
  const q = query.trim().toLocaleLowerCase();
  const found = q
    ? fields.filter((f) => f.label.toLocaleLowerCase().includes(q)).slice(0, MOST)
    : FIRST.flatMap((key) => fields.filter((f) => f.key === key));
  return [
    ...found.map((f) => ({ type: "field" as const, key: f.key })),
    ...(!q || words.signature.toLocaleLowerCase().includes(q) ? [{ type: "signature" as const }] : []),
    ...(!q || words.fillIn.toLocaleLowerCase().includes(q) ? [{ type: "fillIn" as const }] : []),
  ];
};

/** "/" in the text: fields and signing. Drawing the list is the React side's job. */
export const slashFields = (bridge: { current: SlashFieldsBridge | null }) =>
  Extension.create({
    name: "templateSlash",
    addProseMirrorPlugins() {
      return [
        Suggestion<SlashChoice, SlashChoice>({
          editor: this.editor,
          pluginKey: new PluginKey("templateSlash"),
          char: "/",
          // A field's name has spaces in it.
          allowSpaces: true,
          startOfLine: false,
          items: ({ query }) => bridge.current?.find(query) ?? [],
          command: ({ editor, range, props }) => bridge.current?.run(props, editor, range),
          render: () => {
            const draw = (props: SuggestionProps<SlashChoice, SlashChoice>) =>
              bridge.current?.show({ items: props.items, rect: props.clientRect?.() ?? null, command: props.command });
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
