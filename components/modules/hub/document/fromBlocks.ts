import type { HubDraftBlock } from "@/api/modules/operations/propose/draftHub";
import { newBlockId, serializeDoc, type DocNode } from "@/models/hub";

const paragraph = (text: string): DocNode => ({ type: "paragraph", content: [{ type: "text", text }] });

const nodeOf = ({ type, items }: HubDraftBlock): DocNode => {
  const attrs = { id: newBlockId() };
  switch (type) {
    case "HEADING":
      return { type: "heading", attrs: { ...attrs, level: 2 }, content: [{ type: "text", text: items[0] }] };
    case "BULLETS":
    case "NUMBERS":
      return {
        type: type === "BULLETS" ? "bulletList" : "orderedList",
        attrs,
        content: items.map((text) => ({ type: "listItem", content: [paragraph(text)] })),
      };
    default:
      return { ...paragraph(items[0]), attrs };
  }
};

/** Simple blocks as the hub's own document, which is only ever written by code: the server refuses anything off its list. */
export const hubBodyOf = (blocks: HubDraftBlock[]): string => serializeDoc({ type: "doc", content: blocks.map(nodeOf) });
