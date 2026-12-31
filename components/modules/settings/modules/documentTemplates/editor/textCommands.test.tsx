import { Editor } from "@tiptap/core";
import { serializeDoc, type DocNode } from "@/components/modules/hub/document";
import { templateExtensions } from "./extensions";
import { firstPlace, insertInline, insertPageBreak, insertSignature, moveBlock, removeAt, setAttrs } from "./textCommands";

const text = (value: string) => ({ type: "text", text: value });
const open = (content: DocNode[]) => new Editor({ extensions: templateExtensions({ title: "T", body: "B" }), content: { type: "doc", content } as Record<string, unknown> });
const types = (editor: Editor) => (editor.getJSON().content ?? []).map((n) => n.type);
const p = (id: string, value = id): DocNode => ({ type: "paragraph", attrs: { id }, content: value ? [text(value)] : undefined });

describe("a template's text", () => {
  it("reads and writes every node the backend knows, attribute for attribute", () => {
    const content: DocNode[] = [
      { type: "heading", attrs: { id: "h", level: 1 }, content: [text("Contract")] },
      {
        type: "paragraph",
        attrs: { id: "p" },
        content: [
          { type: "text", text: "old", marks: [{ type: "strike" }] },
          { type: "field", attrs: { key: "fullName" } },
          { type: "fillIn", attrs: { id: "f1", name: "Bank account", kind: "text", signer: "a", profileField: null } },
        ],
      },
      { type: "signature", attrs: { id: "s", signer: "a" } },
      { type: "pageBreak", attrs: { id: "b" } },
    ];
    expect(open(content).getJSON().content).toEqual(content);
  });

  it("opens a text ending in a signature without changing it", () => {
    const editor = open([p("a"), { type: "signature", attrs: { id: "s", signer: "x" } }]);
    const before = serializeDoc(editor.getJSON() as DocNode);
    editor.commands.focus("start");
    expect(serializeDoc(editor.getJSON() as DocNode)).toBe(before);
  });

  it("puts a field at the end of the text without a cursor, and at the cursor with one", () => {
    const editor = open([p("a", "one"), p("b", "two")]);
    insertInline(editor, { type: "field", attrs: { key: "today" } }, false);
    expect(editor.getJSON().content?.[1].content?.at(-1)).toMatchObject({ type: "field", attrs: { key: "today" } });
    editor.commands.setTextSelection(1);
    insertInline(editor, { type: "field", attrs: { key: "email" } }, true);
    expect(editor.getJSON().content?.[0].content?.[0]).toMatchObject({ type: "field", attrs: { key: "email" } });
  });

  it("puts a field after a signature into a paragraph of its own", () => {
    const editor = open([{ type: "signature", attrs: { id: "s", signer: "x" } }]);
    insertInline(editor, { type: "field", attrs: { key: "today" } }, false);
    expect(types(editor)).toEqual(["signature", "paragraph"]);
  });

  it("puts a signature after the paragraph with the cursor, or in its place when it is empty", () => {
    const editor = open([p("a"), p("b", ""), p("c")]);
    editor.commands.setTextSelection(1);
    const at = insertSignature(editor, "x", true);
    expect(editor.state.doc.nodeAt(at)?.attrs.signer).toBe("x");
    expect(types(editor)).toEqual(["paragraph", "signature", "paragraph", "paragraph"]);
    editor.commands.setTextSelection(5);
    insertSignature(editor, "y", true);
    expect(types(editor)).toEqual(["paragraph", "signature", "signature", "paragraph"]);
  });

  it("goes on writing under a new page", () => {
    const editor = open([p("a")]);
    editor.commands.setTextSelection(1);
    insertPageBreak(editor);
    expect(types(editor)).toEqual(["paragraph", "pageBreak", "paragraph"]);
  });

  it("moves a block past its neighbour and stops at the ends", () => {
    const editor = open([p("a"), p("bb"), p("c")]);
    const at = moveBlock(editor, 0, 1);
    expect(editor.state.doc.textBetween(0, editor.state.doc.content.size, "|")).toBe("bb|a|c");
    expect(at !== null && editor.state.doc.nodeAt(at)?.textContent).toBe("a");
    expect(moveBlock(editor, 0, -1)).toBeNull();
  });

  it("gives a pasted copy of a thing to fill in an id of its own", () => {
    const fillIn = { type: "fillIn", attrs: { id: "f1", name: "IBAN", kind: "text", signer: "a" } };
    const editor = open([{ type: "paragraph", attrs: { id: "a" }, content: [fillIn] }]);
    editor.commands.insertContentAt(2, fillIn);
    const ids = editor.getJSON().content?.[0].content?.map((n) => (n as DocNode).attrs?.id);
    expect(new Set(ids).size).toBe(2);
    expect(ids).toContain("f1");
  });

  it("finds the first place in the text that has a problem", () => {
    const editor = open([
      { type: "paragraph", attrs: { id: "a" }, content: [text("ab"), { type: "field", attrs: { key: "gone" } }] },
      { type: "signature", attrs: { id: "s", signer: "x" } },
    ]);
    const problem = (kind: "FIELD_GONE" | "SIGNER_NOT_CHOSEN", key: string) => ({ kind, key, name: null, places: [] });
    const at = firstPlace(editor.state.doc, [problem("SIGNER_NOT_CHOSEN", "x"), problem("FIELD_GONE", "gone")]);
    expect(at).toBe(3);
    setAttrs(editor, 3, { key: "office" });
    expect(editor.state.doc.nodeAt(3)?.attrs.key).toBe("office");
    removeAt(editor, 3);
    expect(editor.state.doc.firstChild?.textContent).toBe("ab");
  });
});
