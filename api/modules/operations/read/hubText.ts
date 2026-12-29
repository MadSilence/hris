type Node = { type?: string; text?: string; attrs?: Record<string, unknown> | null; content?: Node[] };

const inline = (node: Node): string =>
  node.type === "text" ? (node.text ?? "") : node.type === "hardBreak" ? "\n" : (node.content ?? []).map(inline).join("");

const lines = (node: Node, indent = ""): string[] => {
  const inside = node.content ?? [];
  switch (node.type) {
    case "heading":
      return [`${"#".repeat(Number(node.attrs?.level) || 2)} ${inline(node)}`];
    case "bulletList":
    case "orderedList":
      return inside.flatMap((item, i) => {
        const [first = "", ...rest] = (item.content ?? []).flatMap((child) => lines(child, `${indent}  `));
        return [`${indent}${node.type === "orderedList" ? `${i + 1}.` : "-"} ${first}`, ...rest];
      });
    case "table":
      return inside.map((row) => (row.content ?? []).map((cell) => inline(cell).trim()).join(" | "));
    case "pageLink":
      return [`Page: ${String(node.attrs?.title ?? "")}`];
    case "image":
      return node.attrs?.alt ? [`Picture: ${String(node.attrs.alt)}`] : [];
    case "paragraph": {
      const text = inline(node);
      return text.trim() ? [text] : [];
    }
    default:
      return inside.flatMap((child) => lines(child, indent));
  }
};

/** A hub document's words for a model to read: headings, lists and tables kept, every look dropped. */
export const hubText = (body: string | null | undefined): string => {
  if (!body) return "";
  try {
    return lines(JSON.parse(body) as Node).join("\n");
  } catch {
    return "";
  }
};
