/** A place in the document drawn over by the page: found by the hidden text the PDF carries there. */
export type PdfMark = {
  id: string;
  /** The hidden text, unique in the document. */
  anchor: string;
  text: string;
  tone: "empty" | "wrong" | "filled" | "plain";
  /** How much room the document leaves for it, in PDF points. */
  room: number;
};

type TextItem = { str?: string; transform?: number[] };

/** Where each anchor starts, in PDF points from the page's bottom left. One text run may be cut into several items. */
export const findAnchors = (items: TextItem[], anchors: string[]): Map<string, { x: number; y: number }> => {
  const starts: number[] = [];
  let text = "";
  for (const item of items) {
    starts.push(text.length);
    text += item.str ?? "";
  }
  const found = new Map<string, { x: number; y: number }>();
  for (const anchor of anchors) {
    const at = text.indexOf(anchor);
    if (at < 0) continue;
    // An item with no text shares its start with the next one: the last that starts here is the one that carries it.
    const transform = items[starts.findLastIndex((start) => start <= at)]?.transform;
    if (transform) found.set(anchor, { x: transform[4], y: transform[5] });
  }
  return found;
};
